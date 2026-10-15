/* global describe, it, before, beforeEach */
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';
process.env.CRON_AUTH_TOKEN_HASH = process.env.CRON_AUTH_TOKEN_HASH
  || '2bb80d537b1da3e38bd30361aa855686bde0eacd7162fef6a25fe97bf527a25b'; // sha256('secret')

import fs from 'fs';
import path from 'path';
import sinon from 'sinon';
import { expect } from '../../../test/setup';
import sequelize from '../database';
import User from '../../models/user';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier';
import Poll from '../../models/poll';
import PollGroup from '../../models/poll_group';
import PollQuestion from '../../models/poll_question';
import PollVoter from '../../models/poll_voter';
import Feedback from '../../models/feedback';

// 8:00 AM America/New_York, pinned so DST is part of the contract.
const OCT6_8AM = new Date('2026-10-06T12:00:00.000Z');
const OCT7_8AM = new Date('2026-10-07T12:00:00.000Z');
const OCT8_8AM = new Date('2026-10-08T12:00:00.000Z');
const JAN14_8AM = new Date('2026-01-14T13:00:00.000Z');
const JAN15_8AM = new Date('2026-01-15T13:00:00.000Z');
const DASHBOARD = 'https://engagepre2.digitaljoy.media';

let jobModule = {};
let loadError;
try {
  // Loaded with require so a missing module fails the assertion below
  // instead of aborting the file before any expectation runs.
  // eslint-disable-next-line global-require
  jobModule = require('./dailyVoteSummary');
} catch (err) {
  loadError = err;
}

const runJob = (overrides = {}) => {
  expect(loadError, loadError && (loadError.stack || loadError.message)).to.equal(undefined);
  expect(jobModule.runDailyVoteSummary).to.be.a('function');
  return jobModule.runDailyVoteSummary({
    dashboardOrigin: DASHBOARD,
    ...overrides,
  });
};

const createPlan = async (attrs) => {
  planSeq += 1;
  return Plan.create({
    id: planSeq,
    price: 2900,
    recurringPrice: 2900,
    ...attrs,
  });
};

const createUser = async ({ planId, name, email }) => User.create({
  email,
  name,
  accountName: email.split('@')[0],
  password: 'hashed-password',
  salt: 'test-salt',
  active: true,
  planId: planId || null,
});

const createPoll = async ({ userId, label, type = 'poll', pollGroupId = null, isDeleted = false, position = 1 }) => {
  const poll = await Poll.create({
    userId,
    label,
    type,
    pollGroupId,
    isDeleted,
    isActive: true,
    position,
    revision: 1,
  });
  await PollQuestion.create({
    pollId: poll.id,
    question: `${label || 'untitled'} question`,
    description: 'q',
    order: 1,
    isDeleted: false,
  });
  return poll;
};

let voteSeq = 0;
// Plan ids 1 and 8 are free no matter what the row says. A fresh sqlite
// database would hand Plan.create() id 1, so paid fixtures start above that.
let planSeq = 20;
const addVote = async (pollId, when, { optionId = 11 } = {}) => {
  voteSeq += 1;
  return PollVoter.create({
    voteId: `vote-${voteSeq}`,
    pollId,
    voterId: `voter-${voteSeq}`,
    dateTime: when,
    optionId,
    source: 'WEB',
    isAnonymous: 1,
  });
};

const addFeedback = async (pollId, when) => {
  voteSeq += 1;
  return Feedback.create({
    feedbackId: `fb-${voteSeq}`,
    pollId,
    message: 'a question',
    receivedTimeStamp: when,
    source: 'WEB',
  });
};

describe('BAL-5722 daily vote summary', () => {
  before(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
  });

  beforeEach(async () => {
    voteSeq = 0;
    planSeq = 20;
    // paranoid models soft-delete, and a soft-deleted row still holds unique
    // keys. Rebuilding the schema is the reset that actually frees them.
    await sequelize.sync({ force: true });
  });

  const paidOwner = async (name, email) => {
    const plan = await createPlan({});
    return createUser({ planId: plan.id, name, email });
  };

  it('mails one paid owner a single combined email and skips a quiet engagement', async () => {
    const owner = await paidOwner('Ada Lovelace', 'ada@example.com');
    const noisy = await createPoll({ userId: owner.id, label: 'Launch poll' });
    const quiet = await createPoll({ userId: owner.id, label: 'Quiet poll' });
    await addVote(noisy.id, new Date('2026-10-07T15:00:00.000Z'));
    await addVote(noisy.id, new Date('2026-10-07T18:00:00.000Z'));
    await addVote(quiet.id, new Date('2026-10-06T15:00:00.000Z')); // previous window

    const sendEmail = async () => ({ statusCode: 202 });
    const calls = [];
    const wrapped = (msg) => {
      calls.push(msg);
      return sendEmail(msg);
    };

    await runJob({ now: OCT8_8AM, sendEmail: wrapped });

    expect(calls).to.have.length(1);
    expect(calls[0].email).to.equal('ada@example.com');
    expect(calls[0].subject).to.equal('New votes on Engage - check it out');
    expect(calls[0].body).to.include('Hi Ada Lovelace');
    expect(calls[0].body).to.include('Launch poll');
    expect(calls[0].body).to.include('2 new votes');
    expect(calls[0].body).to.include(`${DASHBOARD}/poll/details/${noisy.id}`);
    expect(calls[0].body).to.include('View Results');
    expect(calls[0].body).to.include('background-color:#2563EB');
    expect(calls[0].body).to.include("Here's your daily recap — new votes came in on your engagements over the last 24 hours.");
    expect(calls[0].body).to.include("If you have any questions, we're happy to help.");
    expect(calls[0].body).to.include('The Digital Joy Engage Team');
    expect(calls[0].body).to.include(`${DASHBOARD}/s/static/img/engage-logo-email.png`);
    expect(calls[0].body).to.not.include('Quiet poll');
  });

  it('uses the singular when the engagement received exactly one vote', async () => {
    const owner = await paidOwner('Grace', 'grace@example.com');
    const poll = await createPoll({ userId: owner.id, label: 'One vote poll' });
    await addVote(poll.id, new Date('2026-10-07T13:00:00.000Z'));
    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(1);
    expect(calls[0].body).to.include('1 new vote');
    expect(calls[0].body).to.not.include('1 new votes');
  });

  it('does not email a free plan, a ChatFree tier, or a user with no plan', async () => {
    // isFreePlan treats ids 1 and 8 as free before it looks at the row.
    const freeUser = await createUser({ planId: 1, name: 'Free User', email: 'free@example.com' });
    const freePoll = await createPoll({ userId: freeUser.id, label: 'Free poll' });
    await addVote(freePoll.id, new Date('2026-10-07T15:00:00.000Z'));

    const webUser = await createUser({ planId: 8, name: 'Web Only', email: 'web@example.com' });
    const webPoll = await createPoll({ userId: webUser.id, label: 'Web only poll' });
    await addVote(webPoll.id, new Date('2026-10-07T15:00:00.000Z'));

    const chatTier = await PlanTier.create({ name: 'ChatFree', displayName: 'Chat Free' });
    const chatPlan = await createPlan({ tierId: chatTier.id, price: 0, recurringPrice: 0 });
    const chatUser = await createUser({ planId: chatPlan.id, name: 'Chat Free', email: 'chat@example.com' });
    const chatPoll = await createPoll({ userId: chatUser.id, label: 'Chat poll' });
    await addVote(chatPoll.id, new Date('2026-10-07T15:00:00.000Z'));

    const noPlan = await createUser({ name: 'No Plan', email: 'none@example.com' });
    const noPlanPoll = await createPoll({ userId: noPlan.id, label: 'No plan poll' });
    await addVote(noPlanPoll.id, new Date('2026-10-07T15:00:00.000Z'));

    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(0);
  });

  it('does not email the free Engage plan and still emails a priced plan', async () => {
    const tier = await PlanTier.create({ name: 'Engage', displayName: 'Engage' });
    const freePlan = await createPlan({
      tierId: tier.id,
      SKU: 'DJ-Engage-F',
      price: null,
      recurringPrice: 0,
    });
    const freeUser = await createUser({
      planId: freePlan.id,
      name: 'Free Engage',
      email: 'engage-free@example.com',
    });
    const freePoll = await createPoll({ userId: freeUser.id, label: 'Free engage poll' });
    await addVote(freePoll.id, new Date('2026-10-07T15:00:00.000Z'));

    const paid = await paidOwner('Paid Engage', 'engage-paid@example.com');
    const paidPoll = await createPoll({ userId: paid.id, label: 'Paid engage poll' });
    await addVote(paidPoll.id, new Date('2026-10-07T15:00:00.000Z'));

    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls.map((call) => call.email)).to.deep.equal(['engage-paid@example.com']);
    expect(calls[0].body).to.include('Paid engage poll');
    expect(calls[0].body).to.not.include('Free engage poll');
  });

  it('sends one email per paid owner and does not include another owner\'s engagements', async () => {
    const ada = await paidOwner('Ada', 'ada2@example.com');
    const grace = await paidOwner('Grace', 'grace2@example.com');
    const adaPoll = await createPoll({ userId: ada.id, label: 'Ada poll' });
    const gracePoll = await createPoll({ userId: grace.id, label: 'Grace poll' });
    await addVote(adaPoll.id, new Date('2026-10-07T16:00:00.000Z'));
    await addVote(gracePoll.id, new Date('2026-10-07T16:00:00.000Z'));

    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls.map((call) => call.email).sort()).to.deep.equal(['ada2@example.com', 'grace2@example.com']);
    const adaMail = calls.find((call) => call.email === 'ada2@example.com');
    const graceMail = calls.find((call) => call.email === 'grace2@example.com');
    expect(adaMail.body).to.include('Ada poll');
    expect(adaMail.body).to.not.include('Grace poll');
    expect(graceMail.body).to.include('Grace poll');
    expect(graceMail.body).to.not.include('Ada poll');
  });

  it('counts a poll group as one engagement and does not also list its polls', async () => {
    const owner = await paidOwner('Group Owner', 'group@example.com');
    const group = await PollGroup.create({
      id: 'group-1',
      userId: owner.id,
      label: 'Town hall',
      deleted: false,
    });
    const first = await createPoll({
      userId: owner.id, label: 'Hidden first', pollGroupId: group.id, position: 1,
    });
    const second = await createPoll({
      userId: owner.id, label: 'Hidden second', pollGroupId: group.id, position: 2,
    });
    await addVote(second.id, new Date('2026-10-07T16:00:00.000Z'));
    await addVote(second.id, new Date('2026-10-07T17:00:00.000Z'));
    await addVote(second.id, new Date('2026-10-07T18:00:00.000Z'));

    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(1);
    expect(calls[0].body).to.include('Town hall');
    expect(calls[0].body).to.include('3 new votes');
    expect(calls[0].body).to.include(`${DASHBOARD}/group-1/poll/${first.id}`);
    expect(calls[0].body).to.not.include('Hidden first');
    expect(calls[0].body).to.not.include('Hidden second');
  });

  it('falls back to the first question when a standalone poll has no label', async () => {
    const owner = await paidOwner('Labeless', 'labeless@example.com');
    const poll = await createPoll({ userId: owner.id, label: null });
    await addVote(poll.id, new Date('2026-10-07T16:00:00.000Z'));
    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls[0].body).to.include('untitled question');
  });

  it('includes the opening instant and excludes the closing instant', async () => {
    const owner = await paidOwner('Boundary', 'boundary@example.com');
    const poll = await createPoll({ userId: owner.id, label: 'Boundary poll' });
    await addVote(poll.id, OCT7_8AM);
    await addVote(poll.id, new Date(OCT8_8AM.getTime() - 1));
    await addVote(poll.id, OCT8_8AM);
    await addVote(poll.id, new Date(OCT7_8AM.getTime() - 1));

    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(1);
    expect(calls[0].body).to.include('2 new votes');
  });

  it('keeps the 8:00 AM ET anchor when the job runs late, and uses the previous day before 8:00 AM', async () => {
    const owner = await paidOwner('Late', 'late@example.com');
    const poll = await createPoll({ userId: owner.id, label: 'Late poll' });
    await addVote(poll.id, new Date('2026-10-07T15:00:00.000Z')); // inside Oct 7 8am–Oct 8 8am
    await addVote(poll.id, new Date('2026-10-08T13:00:00.000Z')); // 9:00 AM ET Oct 8, next window

    const lateCalls = [];
    await runJob({
      now: new Date('2026-10-08T16:00:00.000Z'), // noon ET
      sendEmail: (msg) => {
        lateCalls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(lateCalls).to.have.length(1);
    expect(lateCalls[0].body).to.include('1 new vote');

    const earlyCalls = [];
    await runJob({
      now: new Date('2026-10-08T11:00:00.000Z'), // 7:00 AM ET
      sendEmail: (msg) => {
        earlyCalls.push(msg);
        return { statusCode: 202 };
      },
    });
    // The 3:00 PM UTC vote is inside the previous window (Oct 6 8am–Oct 7 8am)? No.
    // 2026-10-07T15:00Z is 11:00 AM ET Oct 7, which is after Oct 7 8am, so the
    // early run's window [Oct 6 8am, Oct 7 8am) does not include it.
    expect(earlyCalls).to.have.length(0);
  });

  it('uses the EST offset in January', async () => {
    const owner = await paidOwner('Winter', 'winter@example.com');
    const poll = await createPoll({ userId: owner.id, label: 'Winter poll' });
    await addVote(poll.id, JAN14_8AM);
    await addVote(poll.id, JAN15_8AM);
    const calls = [];
    await runJob({
      now: JAN15_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(1);
    expect(calls[0].body).to.include('1 new vote');
  });

  it('counts qa and wordCloud from feedback, and ranking from every poll_voter row', async () => {
    const owner = await paidOwner('Types', 'types@example.com');
    const qa = await createPoll({ userId: owner.id, label: 'Office hours', type: 'qa' });
    const cloud = await createPoll({ userId: owner.id, label: 'Word cloud', type: 'wordCloud' });
    const ranking = await createPoll({ userId: owner.id, label: 'Ranking', type: 'ranking' });
    await addFeedback(qa.id, new Date('2026-10-07T15:00:00.000Z'));
    await addFeedback(cloud.id, new Date('2026-10-07T15:00:00.000Z'));
    await addFeedback(cloud.id, new Date('2026-10-07T16:00:00.000Z'));
    await addVote(ranking.id, new Date('2026-10-07T15:00:00.000Z'), { optionId: null });
    // A multiple-choice row with no option is not a counted vote.
    const choice = await createPoll({ userId: owner.id, label: 'Choice', type: 'poll' });
    await addVote(choice.id, new Date('2026-10-07T15:00:00.000Z'), { optionId: null });
    await addVote(choice.id, new Date('2026-10-07T15:00:00.000Z'), { optionId: 4 });

    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(1);
    expect(calls[0].body).to.include('Office hours');
    expect(calls[0].body).to.include('Word cloud');
    expect(calls[0].body).to.include('2 new votes');
    expect(calls[0].body).to.include('Ranking');
    const choiceAt = calls[0].body.indexOf('Choice');
    expect(choiceAt).to.be.above(-1);
    const choiceBlock = calls[0].body.slice(choiceAt, choiceAt + 160);
    expect(choiceBlock).to.include('1 new vote');
    expect(choiceBlock).to.not.include('2 new votes');
  });

  it('skips deleted polls and deleted groups', async () => {
    const owner = await paidOwner('Deleted', 'deleted@example.com');
    const gone = await createPoll({ userId: owner.id, label: 'Gone poll', isDeleted: true });
    await addVote(gone.id, new Date('2026-10-07T15:00:00.000Z'));
    const group = await PollGroup.create({
      id: 'gone-group', userId: owner.id, label: 'Gone group', deleted: true,
    });
    const child = await createPoll({
      userId: owner.id, label: 'Child', pollGroupId: group.id,
    });
    await addVote(child.id, new Date('2026-10-07T15:00:00.000Z'));

    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(0);
  });

  it('does not send a second email for the same window, and does send again the next day', async () => {
    const owner = await paidOwner('Retry', 'retry@example.com');
    const poll = await createPoll({ userId: owner.id, label: 'Retry poll' });
    await addVote(poll.id, new Date('2026-10-07T15:00:00.000Z'));
    await addVote(poll.id, new Date('2026-10-08T15:00:00.000Z'));
    const calls = [];
    const sendEmail = (msg) => {
      calls.push(msg);
      return { statusCode: 202 };
    };
    await runJob({ now: OCT8_8AM, sendEmail });
    await runJob({ now: new Date('2026-10-08T12:05:00.000Z'), sendEmail });
    expect(calls).to.have.length(1);

    await runJob({ now: new Date('2026-10-09T12:00:00.000Z'), sendEmail });
    expect(calls).to.have.length(2);
    expect(calls[1].body).to.include('1 new vote');
  });

  it('sends on a later retry when the first attempt throws', async () => {
    const owner = await paidOwner('Flaky', 'flaky@example.com');
    const poll = await createPoll({ userId: owner.id, label: 'Flaky poll' });
    await addVote(poll.id, new Date('2026-10-07T15:00:00.000Z'));
    let attempt = 0;
    const sendEmail = () => {
      attempt += 1;
      if (attempt === 1) {
        throw new Error('smtp down');
      }
      return { statusCode: 202 };
    };
    try {
      await runJob({ now: OCT8_8AM, sendEmail });
      expect.fail('first send should throw');
    } catch (err) {
      expect(err.message).to.equal('smtp down');
    }
    await runJob({ now: OCT8_8AM, sendEmail });
    expect(attempt).to.equal(2);
  });

  it('registers a cron route gated by the hashed token header and outside JWT', () => {
    const routes = fs.readFileSync(path.join(__dirname, '../../routes/poll/index.js'), 'utf8');
    const expressConfig = fs.readFileSync(path.join(__dirname, '../../config/express.js'), 'utf8');
    expect(routes).to.include('/scheduled/daily-vote-summary');
    expect(expressConfig).to.match(/\/poll\/scheduled\/daily-vote-summary/);

    expect(loadError, loadError && loadError.message).to.equal(undefined);
    expect(jobModule.isCronTokenValid).to.be.a('function');

    const statuses = [];
    const next = () => statuses.push('next');
    jobModule.isCronTokenValid({ get: () => 'secret' }, { sendStatus: (code) => statuses.push(code) }, next);
    jobModule.isCronTokenValid({ get: () => 'nope' }, { sendStatus: (code) => statuses.push(code) }, next);
    expect(statuses).to.deep.equal(['next', 401]);
  });

  it('derives the dashboard origin from the password-reset link', () => {
    expect(loadError, loadError && loadError.message).to.equal(undefined);
    expect(jobModule.dashboardOriginFromResetLink).to.be.a('function');
    expect(jobModule.dashboardOriginFromResetLink(
      'https://engagepre2.digitaljoy.media/password/reset/'
    )).to.equal('https://engagepre2.digitaljoy.media');
    expect(jobModule.dashboardOriginFromResetLink(
      'http://localhost:8080/password/reset/'
    )).to.equal('http://localhost:8080');
  });

  it('does not email when nothing arrived, including a paid owner whose only vote is outside the window', async () => {
    const owner = await paidOwner('Silent', 'silent@example.com');
    const poll = await createPoll({ userId: owner.id, label: 'Old poll' });
    await addVote(poll.id, OCT6_8AM);
    const calls = [];
    await runJob({
      now: OCT8_8AM,
      sendEmail: (msg) => {
        calls.push(msg);
        return { statusCode: 202 };
      },
    });
    expect(calls).to.have.length(0);
  });

  it('counts mysql votes one source at a time so the date index can be used', async () => {
    expect(loadError, loadError && (loadError.stack || loadError.message)).to.equal(undefined);
    expect(jobModule.countVotersByPoll).to.be.a('function');

    const query = sinon.stub(sequelize, 'query');
    const dialect = sinon.stub(sequelize, 'getDialect').returns('mysql');
    query.callsFake((sql) => {
      if (String(sql).includes('DISTINCT `source`')) {
        return Promise.resolve([{ source: 'WEB' }, { source: 'SMS' }, { source: null }]);
      }
      return Promise.resolve([{ pollId: 5, voteCount: '2' }]);
    });
    try {
      const rows = await jobModule.countVotersByPoll(
        new Date('2026-10-08T12:00:00.000Z'),
        new Date('2026-10-09T12:00:00.000Z'),
        { requireOption: true }
      );
      const calls = query.getCalls();
      expect(calls[0].args[0]).to.include('DISTINCT `source`');
      expect(calls[0].args[0]).to.include('poll_voters');
      const counts = calls.slice(1);
      expect(counts).to.have.length(3);
      const web = counts.find((call) => call.args[1].replacements.source === 'WEB');
      const missing = counts.find((call) => call.args[1].replacements.source == null);
      expect(web.args[0]).to.include('`source` = :source');
      expect(web.args[0]).to.include('`dateTime` >= :start');
      expect(web.args[0]).to.include('`dateTime` < :end');
      expect(web.args[0]).to.include('`optionId` IS NOT NULL');
      expect(web.args[0]).to.include('GROUP BY `pollId`');
      expect(web.args[1].replacements.start).to.equal('2026-10-08 12:00:00');
      expect(web.args[1].replacements.end).to.equal('2026-10-09 12:00:00');
      expect(missing.args[0]).to.include('`source` IS NULL');
      expect(rows).to.deep.equal([{ pollId: 5, voteCount: 6 }]);
    } finally {
      query.restore();
      dialect.restore();
    }
  });
});
