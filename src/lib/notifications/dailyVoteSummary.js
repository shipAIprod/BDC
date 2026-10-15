import hash from 'hash.js';
import { Op } from 'sequelize';
import sequelize from '../database';
import User from '../../models/user';
import Plan from '../../models/plan';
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

function engagementCard(item, first) {
  const padding = first ? '20px 32px 0 32px' : '14px 32px 0 32px';
  return `<tr>
            <td style="padding:${padding};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E5E7EB; border-radius:10px;">
                <tr>
                  <td valign="middle" style="padding:20px 16px 20px 20px;">
                    <p style="margin:0; font-size:16px; font-weight:700; color:#111827;">${escapeHtml(item.name)}</p>
                    <p style="margin:6px 0 0 0; font-size:15px; color:#4B5563;">${voteLabel(item.count)}</p>
                  </td>
                  <td width="120" valign="middle" align="right" style="padding:20px 20px 20px 0;">
                    <a href="${escapeHtml(item.url)}" style="display:inline-block; font-size:13px; font-weight:700; color:#FFFFFF; text-decoration:none; background-color:#2563EB; border-radius:6px; padding:10px 16px; white-space:nowrap;">View Results</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
}

function renderBody(userName, engagements, logoUrl) {
  const cards = engagements.map((item, index) => engagementCard(item, index === 0)).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>New votes on Engage - check it out</title>
</head>
<body style="margin:0; padding:0; background-color:#EEF1F5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <div style="display:none; max-height:0; overflow:hidden; opacity:0;">
    New votes coming on your engagement — check out!
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#EEF1F5; padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px; width:100%; background-color:#FFFFFF; border-radius:10px; overflow:hidden; border:1px solid #E2E6EC;">
          <tr>
            <td align="center" style="padding:28px 32px 20px 32px; background-color:#EEF1F5;">
              <img src="${escapeHtml(logoUrl)}" width="180" alt="Digital Joy Engage" style="display:block; width:180px; height:auto;">
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 4px 32px;">
              <p style="margin:0; font-size:15px; line-height:1.6; color:#111827;">Hi ${escapeHtml(userName)},</p>
              <p style="margin:12px 0 0 0; font-size:15px; line-height:1.6; color:#111827;">Here's your daily recap — new votes came in on your engagements over the last 24 hours.</p>
            </td>
          </tr>
          ${cards}
          <tr>
            <td style="padding:24px 32px 4px 32px;">
              <p style="margin:0; font-size:14px; line-height:1.6; color:#4B5563;">If you have any questions, we're happy to help.</p>
              <p style="margin:16px 0 0 0; font-size:14px; line-height:1.6; color:#111827;">Sincerely,<br>The Digital Joy Engage Team</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px 28px 32px;">
              <hr style="border:none; border-top:1px solid #EDEFF3; margin:0 0 16px 0;">
              <p style="margin:0; font-size:11px; line-height:1.5; color:#9CA3AF;">You're receiving this because you own an engagement with new activity. We'll only email you when there's something new.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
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

function utcSqlDate(value) {
  return new Date(value).toISOString().slice(0, 19).replace('T', ' ');
}

function mergeVoteCounts(groups) {
  const totals = new Map();
  groups.forEach((row) => {
    const pollId = Number(row.pollId);
    totals.set(pollId, (totals.get(pollId) || 0) + (Number(row.voteCount) || 0));
  });
  return [...totals.entries()].map(([pollId, voteCount]) => ({ pollId, voteCount }));
}

function countModelByPoll(model, field, where) {
  return model.findAll({
    attributes: ['pollId', [sequelize.fn('COUNT', sequelize.col(field)), 'voteCount']],
    where,
    group: ['pollId'],
    raw: true,
  });
}

export async function countVotersByPoll(start, end, { requireOption = false } = {}) {
  if (sequelize.getDialect() !== 'mysql') {
    const where = { dateTime: { [Op.gte]: start, [Op.lt]: end } };
    if (requireOption) where.optionId = { [Op.ne]: null };
    return countModelByPoll(PollVoter, 'voteId', where);
  }

  // GROUP BY pollId alone makes MySQL scan the pollId index across all of
  // poll_voters. source leads idx_pv_source_datetime_pollId, so one range
  // per source reads that day's votes.
  const sources = await sequelize.query(
    'SELECT DISTINCT `source` FROM `poll_voters`',
    { type: sequelize.QueryTypes.SELECT }
  );
  const optionSql = requireOption ? ' AND `optionId` IS NOT NULL' : '';
  const groups = await Promise.all(sources.map((row) => {
    const sourceIsNull = row.source == null;
    return sequelize.query(
      `SELECT \`pollId\`, COUNT(\`voteId\`) AS \`voteCount\`
       FROM \`poll_voters\`
       WHERE ${sourceIsNull ? '`source` IS NULL' : '`source` = :source'}
         AND \`dateTime\` >= :start AND \`dateTime\` < :end${optionSql}
       GROUP BY \`pollId\``,
      {
        replacements: {
          source: row.source,
          start: utcSqlDate(start),
          end: utcSqlDate(end),
        },
        type: sequelize.QueryTypes.SELECT,
      }
    );
  }));
  return mergeVoteCounts([].concat(...groups));
}

async function loadVoteMaps(start, end) {
  const inWindow = { [Op.gte]: start, [Op.lt]: end };
  const [allVoters, optionVoters, feedback] = await Promise.all([
    countVotersByPoll(start, end),
    countVotersByPoll(start, end, { requireOption: true }),
    countModelByPoll(Feedback, 'feedbackId', { receivedTimeStamp: inWindow }),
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

function positiveAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0;
}

async function isPaidPlan(planId, cache) {
  if (!planId) return false;
  if (cache.has(planId)) return cache.get(planId);
  // isFreePlan only treats plan ids 1 and 8, plus ChatFree, as free.
  // The Engage free plan (DJ-Engage-F) has a zero recurring price and was mailed.
  let paid = false;
  try {
    const plan = await Plan.findByPk(planId, { attributes: ['price', 'recurringPrice'] });
    paid = !!plan && (positiveAmount(plan.price) || positiveAmount(plan.recurringPrice));
  } catch (err) {
    paid = false;
  }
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
  const origin = String(dashboardOrigin || '').replace(/\/$/, '');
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
        body: renderBody(user.name, engagements, `${origin}/s/static/img/engage-logo-email.png`),
        email: user.email,
      });
    } catch (err) {
      await claim.destroy({ force: true });
      throw err;
    }
  }
}
