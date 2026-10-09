import hash from 'hash.js';
import { Op } from 'sequelize';
import sequelize from '../database';
import { isFreePlan } from '../plans';
import User from '../../models/user';
import Poll from '../../models/poll';
import PollGroup from '../../models/poll_group';
import PollQuestion from '../../models/poll_question';
import PollVoter from '../../models/poll_voter';
import Feedback from '../../models/feedback';
import DailyVoteSummarySend from '../../models/daily_vote_summary_send';

const SUBJECT = 'New votes on Engage - check it out';
const ET = 'America/New_York';

const liveFlag = (field) => ({
  [Op.or]: [{ [field]: false }, { [field]: null }],
});

export function dashboardOriginFromResetLink(link) {
  return String(link || '').replace(/\/password\/reset\/?$/, '');
}

export const isCronTokenValid = (req, res, next) => {
  const header = req.get('token');
  const token = hash.sha256().update(header || '').digest('hex');
  return token === process.env.CRON_AUTH_TOKEN_HASH ? next() : res.sendStatus(401);
};

function etParts(date) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: ET,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = {};
  fmt.formatToParts(date).forEach((part) => {
    if (part.type !== 'literal') parts[part.type] = part.value;
  });
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function offsetMinutes(instant) {
  const parts = etParts(instant);
  const asUtc = Date.UTC(
    parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second
  );
  return (asUtc - instant.getTime()) / 60000;
}

function eightAmEt(year, month, day) {
  const wall = Date.UTC(year, month - 1, day, 8, 0, 0);
  let utc = wall;
  for (let i = 0; i < 3; i += 1) {
    utc = wall - offsetMinutes(new Date(utc)) * 60000;
  }
  return new Date(utc);
}

function shiftEtDate(year, month, day, deltaDays) {
  const probe = new Date(Date.UTC(year, month - 1, day, 16, 0, 0) + deltaDays * 86400000);
  return etParts(probe);
}

export function voteWindow(now) {
  const parts = etParts(now);
  let end = eightAmEt(parts.year, parts.month, parts.day);
  if (now < end) {
    const prev = shiftEtDate(parts.year, parts.month, parts.day, -1);
    end = eightAmEt(prev.year, prev.month, prev.day);
  }
  const endParts = etParts(end);
  const startParts = shiftEtDate(endParts.year, endParts.month, endParts.day, -1);
  return { start: eightAmEt(startParts.year, startParts.month, startParts.day), end };
}

function formatAnchor(date) {
  const month = new Intl.DateTimeFormat('en-US', { timeZone: ET, month: 'short' }).format(date);
  const parts = etParts(date);
  return `${month} ${parts.day}, ${parts.year}, 8:00 AM ET`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function voteLabel(count) {
  return count === 1 ? '1 new vote' : `${count} new votes`;
}

function renderBody(userName, start, end, engagements) {
  const blocks = engagements.map((item) => (
    `<p><strong>${escapeHtml(item.name)}</strong><br>`
    + `${voteLabel(item.count)}<br>`
    + `→ <a href="${escapeHtml(item.url)}">View Results</a></p>`
  )).join('\n');
  return [
    `<p>Hi ${escapeHtml(userName)},</p>`,
    '<p>Here\'s your daily recap - new votes came in on your engagements over the last 24 hours.</p>',
    blocks,
    `<p>${formatAnchor(start)} – ${formatAnchor(end)}</p>`,
    '<p>If you have any questions, we are available to assist.</p>',
    '<p>Sincerely,<br>The Digital Joy Engage Team.</p>',
  ].join('\n');
}

function toMap(rows) {
  const map = new Map();
  rows.forEach((row) => {
    map.set(Number(row.pollId), Number(row.voteCount) || 0);
  });
  return map;
}

function countFor(poll, maps) {
  const id = Number(poll.id);
  if (poll.type === 'qa' || poll.type === 'wordCloud') return maps.feedback.get(id) || 0;
  if (poll.type === 'ranking') return maps.voters.get(id) || 0;
  return maps.withOption.get(id) || 0;
}

async function loadVoteMaps(start, end) {
  const inWindow = { [Op.gte]: start, [Op.lt]: end };
  const counted = (model, field, where) => model.findAll({
    attributes: ['pollId', [sequelize.fn('COUNT', sequelize.col(field)), 'voteCount']],
    where,
    group: ['pollId'],
    raw: true,
  });
  const [allVoters, optionVoters, feedback] = await Promise.all([
    counted(PollVoter, 'voteId', { dateTime: inWindow }),
    counted(PollVoter, 'voteId', { dateTime: inWindow, optionId: { [Op.ne]: null } }),
    counted(Feedback, 'feedbackId', { receivedTimeStamp: inWindow }),
  ]);
  return {
    voters: toMap(allVoters),
    withOption: toMap(optionVoters),
    feedback: toMap(feedback),
  };
}

async function engagementsByUser(maps, dashboardOrigin) {
  const origin = String(dashboardOrigin || '').replace(/\/$/, '');
  const pollIds = [...new Set([
    ...maps.voters.keys(),
    ...maps.withOption.keys(),
    ...maps.feedback.keys(),
  ])];
  const byUser = new Map();
  if (!pollIds.length) return byUser;

  const add = (userId, engagement) => {
    if (!userId || !engagement || engagement.count <= 0) return;
    if (!byUser.has(userId)) byUser.set(userId, []);
    byUser.get(userId).push(engagement);
  };

  const voted = await Poll.findAll({
    where: { id: { [Op.in]: pollIds }, ...liveFlag('isDeleted') },
  });
  const groupIds = [...new Set(voted.map((poll) => poll.pollGroupId).filter(Boolean))];
  const siblings = groupIds.length
    ? await Poll.findAll({
      where: { pollGroupId: { [Op.in]: groupIds }, ...liveFlag('isDeleted') },
    })
    : [];
  const groups = groupIds.length
    ? await PollGroup.findAll({
      where: { id: { [Op.in]: groupIds }, ...liveFlag('deleted') },
    })
    : [];
  const groupById = new Map(groups.map((group) => [group.id, group]));

  const standalone = voted.filter((poll) => !poll.pollGroupId);
  const needQuestion = standalone.filter((poll) => !poll.label).map((poll) => poll.id);
  const questionName = new Map();
  if (needQuestion.length) {
    const questions = await PollQuestion.findAll({
      where: { pollId: { [Op.in]: needQuestion }, ...liveFlag('isDeleted') },
      order: [['order', 'ASC'], ['id', 'ASC']],
    });
    questions.forEach((question) => {
      if (!questionName.has(question.pollId)) questionName.set(question.pollId, question.question);
    });
  }

  standalone.forEach((poll) => {
    add(poll.userId, {
      name: poll.label || questionName.get(poll.id) || 'Engagement',
      count: countFor(poll, maps),
      url: `${origin}/poll/details/${poll.id}`,
    });
  });

  const childrenByGroup = new Map();
  siblings.forEach((poll) => {
    if (!groupById.has(poll.pollGroupId)) return;
    if (!childrenByGroup.has(poll.pollGroupId)) childrenByGroup.set(poll.pollGroupId, []);
    childrenByGroup.get(poll.pollGroupId).push(poll);
  });

  childrenByGroup.forEach((children, groupId) => {
    const group = groupById.get(groupId);
    const first = children.slice().sort((a, b) => (a.position || 0) - (b.position || 0) || a.id - b.id)[0];
    const count = children.reduce((sum, poll) => sum + countFor(poll, maps), 0);
    add(group.userId, {
      name: group.label || 'Engagement',
      count,
      url: `${origin}/${group.id}/poll/${first.id}`,
    });
  });

  byUser.forEach((engagements) => {
    engagements.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  });
  return byUser;
}

function defaultSend(message) {
  // Loaded lazily so a test that injects sendEmail does not initialize SendGrid.
  // eslint-disable-next-line global-require
  const email = require('../../api/email/email.controller');
  return email.sendEmail(message);
}

async function isPaidPlan(planId, cache) {
  if (!planId) return false;
  if (cache.has(planId)) return cache.get(planId);
  const paid = !(await isFreePlan(planId));
  cache.set(planId, paid);
  return paid;
}

async function loadOwners(ids) {
  const keyed = await User.findAll({ where: { id: { [Op.in]: ids } } });
  if (keyed.length || sequelize.getDialect() !== 'sqlite') return keyed;
  // Invite.hasOne(User, { foreignKey: 'userId' }) collides with the primary
  // key column. sequelize.sync then creates auth_user.userId as a nullable
  // FK, so the id Sequelize returns is the sqlite rowid and the column is
  // null. MySQL migrations are unaffected.
  const rows = await sequelize.query(
    'SELECT rowid AS id, name, email, planId FROM auth_user WHERE rowid IN (:ids) AND deletedAt IS NULL',
    { replacements: { ids }, type: sequelize.QueryTypes.SELECT }
  );
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    email: row.email,
    planId: row.planId,
  }));
}

async function claimSend(userId, windowEnd) {
  try {
    return await DailyVoteSummarySend.create({ userId, windowEnd });
  } catch (err) {
    if (err && err.name === 'SequelizeUniqueConstraintError') return null;
    throw err;
  }
}

export async function runDailyVoteSummary({
  now = new Date(),
  sendEmail,
  dashboardOrigin,
} = {}) {
  const when = now instanceof Date ? now : new Date(now);
  const { start, end } = voteWindow(when);
  const maps = await loadVoteMaps(start, end);
  const byUser = await engagementsByUser(maps, dashboardOrigin);
  if (!byUser.size) return;

  const users = await loadOwners([...byUser.keys()]);
  const deliver = sendEmail || defaultSend;
  const paidCache = new Map();

  for (const user of users) {
    const engagements = byUser.get(user.id) || byUser.get(Number(user.id)) || [];
    if (!engagements.length) continue;
    if (!(await isPaidPlan(user.planId, paidCache))) continue;

    const claim = await claimSend(user.id, end);
    if (!claim) continue;
    try {
      await deliver({
        subject: SUBJECT,
        body: renderBody(user.name, start, end, engagements),
        email: user.email,
      });
    } catch (err) {
      await claim.destroy({ force: true });
      throw err;
    }
  }
}
