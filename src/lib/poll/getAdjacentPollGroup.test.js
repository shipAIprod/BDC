/* global describe, it, before */
import { expect } from '../../../test/setup';
import sequelize from '../database';
import { initializeAssociations } from '../../models/associations';
import User from '../../models/user';
import Poll from '../../models/poll';
import PollGroup from '../../models/poll_group';
import { getAdjacentPollByPollGroupId } from './get';

initializeAssociations();

describe('poll getAdjacentPollByPollGroupId', () => {
  before(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
  });

  it('returns the next poll inside the requested poll group only', async () => {
    const user = await User.create({
      email: `group-nav-${Date.now()}@example.com`,
      accountName: `group-nav-${Date.now()}`,
      password: 'hashed-password',
      salt: 'test-salt',
      active: true
    });

    const firstGroupId = 'template-group-1';
    const secondGroupId = 'template-group-2';

    await Promise.all([
      PollGroup.create({
        id: firstGroupId,
        userId: user.id,
        label: 'Template Trivia',
        labelLowerCase: 'template trivia',
        deleted: false
      }),
      PollGroup.create({
        id: secondGroupId,
        userId: user.id,
        label: 'Other Trivia',
        labelLowerCase: 'other trivia',
        deleted: false
      })
    ]);

    const [firstQuestion, secondQuestion, otherGroupQuestion] = await Promise.all([
      Poll.create({
        userId: user.id,
        isActive: false,
        isDeleted: false,
        type: 'poll',
        position: 1,
        revision: 1,
        label: 'First template question',
        pollGroupId: firstGroupId
      }),
      Poll.create({
        userId: user.id,
        isActive: false,
        isDeleted: false,
        type: 'poll',
        position: 2,
        revision: 1,
        label: 'Second template question',
        pollGroupId: firstGroupId
      }),
      Poll.create({
        userId: user.id,
        isActive: false,
        isDeleted: false,
        type: 'poll',
        position: 3,
        revision: 1,
        label: 'Other group question',
        pollGroupId: secondGroupId
      })
    ]);

    const nextPollId = await getAdjacentPollByPollGroupId({
      pollId: firstQuestion.id,
      pollGroupId: firstGroupId,
      next: true
    });

    expect(nextPollId).to.equal(secondQuestion.id);
    expect(nextPollId).to.not.equal(otherGroupQuestion.id);
  });
});
