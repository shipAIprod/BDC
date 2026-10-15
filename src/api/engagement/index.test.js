/* global describe, it */
import { expect, sandbox } from '../../../test/setup';
import { getAll } from './index';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import gamificationControls from '../../controllers/gamification';

describe('Engagement API - getAll', () => {
  it('returns poll groups without duplicating grouped polls as singles', async () => {
    sandbox.stub(gamificationControls, 'getSettings').resolves({
      dataValues: {
        pollGroups: []
      }
    });

    sandbox.stub(pollGroupLib, 'getAll').resolves([
      {
        pollGroupId: 'group-1',
        label: 'Literature',
        dateModified: '2026-05-01T13:12:49.000Z',
        pollIds: [9666, 9667],
        polls: [
          { id: 9666, position: 1 },
          { id: 9667, position: 2 }
        ]
      }
    ]);

    sandbox.stub(pollLib.get, 'paginatedList').resolves([
      {
        id: 9666,
        label: 'Who wrote To Kill a Mockingbird?',
        updatedAt: '2026-05-01T13:09:34.000Z',
        position: 1,
        poll_questions: [{ question: 'Who wrote To Kill a Mockingbird?' }],
        isActive: false
      },
      {
        id: 9667,
        label: 'Which American author wrote The Great Gatsby?',
        updatedAt: '2026-05-01T13:09:34.000Z',
        position: 2,
        poll_questions: [{ question: 'Which American author wrote The Great Gatsby?' }],
        isActive: false
      },
      {
        id: 9700,
        label: 'Standalone poll',
        updatedAt: '2026-05-01T13:15:00.000Z',
        position: 3,
        poll_questions: [{ question: 'Standalone poll' }],
        isActive: false
      }
    ]);

    sandbox.stub(pollLib.get, 'batchGetVotePercentages').resolves({
      9666: { id1: 1 },
      9667: { id2: 1 }
    });
    sandbox.stub(pollLib.get, 'calculateVoteCounts').returns({
      9666: 1,
      9667: 1
    });
    sandbox.stub(pollLib.get, 'getUniqueParticipantIdsByPollIds').resolves({
      9666: ['voter-1'],
      9667: ['voter-1']
    });

    const req = {
      user: { id: 3474 },
      query: {
        pageNumber: 1,
        limit: 50,
        order: 'des',
        filter: ''
      }
    };
    const res = { send: sandbox.stub() };
    const next = sandbox.stub();

    await getAll[getAll.length - 1](req, res, next);

    expect(next).to.not.have.been.called;
    expect(res.send).to.have.been.calledOnce;

    const payload = res.send.getCall(0).args[0];
    expect(payload.itemTotal).to.equal(2);

    const pollIds = payload.data
      .filter((item) => item.type === 'poll')
      .map((item) => item.id);
    expect(pollIds).to.deep.equal([9700]);

    const pollGroupIds = payload.data
      .filter((item) => item.type === 'pollgroup')
      .map((item) => item.id);
    expect(pollGroupIds).to.deep.equal(['group-1']);

    const pollGroup = payload.data.find((item) => item.type === 'pollgroup');
    expect(pollGroup.data.voteCount).to.equal(2);
    expect(pollGroup.data.participantCount).to.equal(1);
  });
});
