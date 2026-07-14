/* global describe, it, before, beforeEach */
// Set environment variables before any imports that might need them
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';

import { expect, sandbox } from '../../../test/setup';
import sequelize from '../../lib/database';
import { initializeAssociations } from '../../models/associations';
import User from '../../models/user';
import Poll from '../../models/poll';
import WebPoll from '../../models/web_poll';
import PollVoter from '../../models/poll_voter';
import * as featureLib from '../lib/feature';
import { receiveWebVote, isVoteAllowed } from './webVoting';

initializeAssociations();

// Small helper: the receiveWebVote controller responds 202 immediately and then
// processes the vote asynchronously (fire-and-forget). Poll the DB until the
// expected state is reached, or give up after `timeoutMs`.
const waitFor = async (predicate, timeoutMs = 2000, stepMs = 25) => {
  const deadline = Date.now() + timeoutMs;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    if (await predicate()) return true;
    if (Date.now() > deadline) return false;
    await new Promise((r) => setTimeout(r, stepMs));
  }
};

const makeRes = () => {
  const res = {};
  res.status = sandbox.stub().returns(res);
  res.send = sandbox.stub().returns(res);
  return res;
};

describe('webVoting.receiveWebVote (smoke)', () => {
  before(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
  });

  let user;
  let poll;

  // NOTE: explicit primary keys are set on purpose. Under the in-memory SQLite
  // test DB (Sequelize 5, paranoid), an autoincrement PK can persist as NULL
  // after a `destroy({ where: {} })` in beforeEach, which then breaks the
  // vote pipeline's `User.findByPk(poll.userId)` lookup. Production runs MySQL
  // where this does not happen; fixing the SQLite quirk is out of scope, so we
  // pin ids to keep the smoke test deterministic.
  const OWNER_ID = 1001;
  const POLL_ID = 2001;

  const seedPoll = async ({ generalLimit }) => {
    user = await User.create({
      id: OWNER_ID,
      email: `voter-owner-${Date.now()}-${Math.random()}@example.com`,
      password: 'pw-Password-1!',
      active: true,
      verified: true,
      // A monthly response allowance so the vote pipeline's response-limit
      // check does not treat the owner as already at their limit (a null
      // planLimit coerces to 0 and blocks the vote).
      planLimit: 1000,
      planLengthName: 'month',
    });
    poll = await Poll.create({
      id: POLL_ID,
      userId: user.id,
      isActive: true,
      type: 'poll',
      position: 1,
      revision: 1,
      label: 'Vote Poll',
    });
    const option = { id: 1001, text: 'Option A', order: 1 };
    await WebPoll.create({
      pollId: poll.id,
      userId: user.id,
      product: 'poll',
      generalLimit,
      votingEnabled: true,
      questions: [
        {
          id: 5001,
          text: 'Q?',
          order: 1,
          options: [option],
        },
      ],
    });
  };

  beforeEach(async () => {
    sandbox.restore();
    await PollVoter.destroy({ where: {}, force: true });
    await WebPoll.destroy({ where: {}, force: true });
    await Poll.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });
    // Keep the vote pipeline off the feature tables during smoke tests.
    sandbox.stub(featureLib, 'getByUserId').resolves({ captchaEnabled: false });
  });

  it("service === 'ping' short-circuits with a success response and no DB write", async () => {
    await seedPoll({ generalLimit: -1 });
    const res = makeRes();
    const event = {
      body: { pollId: poll.id, id: 1001, userCookie: 'cookie-ping' },
      headers: { service: 'ping' },
    };

    await receiveWebVote(event, res);

    expect(res.send).to.have.been.called;
    // ping path does not set a status code and never records a vote
    expect(res.status).to.not.have.been.called;
    const count = await PollVoter.count();
    expect(count).to.equal(0);
  });

  it('returns 400 for invalid vote data (missing userCookie)', async () => {
    await seedPoll({ generalLimit: -1 });
    const res = makeRes();
    const event = {
      body: { pollId: poll.id, id: 1001, userCookie: '' },
      headers: {},
    };

    await receiveWebVote(event, res);

    expect(res.status).to.have.been.calledWith(400);
  });

  it('records a vote for a valid poll/option', async () => {
    await seedPoll({ generalLimit: -1 });
    const res = makeRes();
    const event = {
      body: { pollId: poll.id, id: 1001, userCookie: 'cookie-happy' },
      headers: {},
    };

    await receiveWebVote(event, res);

    // Acknowledged immediately with 202
    expect(res.status).to.have.been.calledWith(202);

    const recorded = await waitFor(async () => (await PollVoter.count()) >= 1);
    expect(recorded).to.equal(true);

    const vote = await PollVoter.findOne({ where: { voterId: 'cookie-happy' } });
    expect(vote).to.exist;
    expect(vote.pollId).to.equal(poll.id);
    expect(vote.optionId).to.equal(1001);
    expect(vote.source).to.equal('WEB');
  });

  it('does not record an additional vote once the voter is at generalLimit', async () => {
    await seedPoll({ generalLimit: 1 });
    // Seed one existing WEB vote for this voter so they are already at the limit.
    await PollVoter.create({
      voteId: 'existing-vote-1',
      voterId: 'cookie-limit',
      pollId: poll.id,
      optionId: 1001,
      source: 'WEB',
      dateTime: new Date(),
    });

    const res = makeRes();
    const event = {
      body: { pollId: poll.id, id: 1001, userCookie: 'cookie-limit' },
      headers: {},
    };

    await receiveWebVote(event, res);
    expect(res.status).to.have.been.calledWith(202);

    // Give the async pipeline a chance to (not) write, then assert no new row.
    await new Promise((r) => setTimeout(r, 300));
    const count = await PollVoter.count({ where: { voterId: 'cookie-limit' } });
    expect(count).to.equal(1);
  });

  describe('isVoteAllowed', () => {
    it('allows a vote below the general limit and rejects at the limit', async () => {
      await seedPoll({ generalLimit: 2 });

      // 0 votes so far -> allowed
      expect(await isVoteAllowed({ pollId: poll.id, voterId: 'v1' })).to.equal(true);

      // Reach the limit
      await PollVoter.create({
        voteId: 'v1-a', voterId: 'v1', pollId: poll.id, optionId: 1001, source: 'WEB', dateTime: new Date(),
      });
      await PollVoter.create({
        voteId: 'v1-b', voterId: 'v1', pollId: poll.id, optionId: 1001, source: 'WEB', dateTime: new Date(),
      });

      expect(await isVoteAllowed({ pollId: poll.id, voterId: 'v1' })).to.equal(false);
    });

    it('always allows when generalLimit is -1 (unlimited)', async () => {
      await seedPoll({ generalLimit: -1 });
      await PollVoter.create({
        voteId: 'u-1', voterId: 'v2', pollId: poll.id, optionId: 1001, source: 'WEB', dateTime: new Date(),
      });
      expect(await isVoteAllowed({ pollId: poll.id, voterId: 'v2' })).to.equal(true);
    });
  });
});
