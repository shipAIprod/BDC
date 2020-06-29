const UserGroup = require('../../models/user_group');
const BallotError = require('../../lib/errors/BallotError');

export const addUserToGroup = async (groupId, userId) => {
  try {
    return await UserGroup.create({
      groupId,
      userId
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GROUP_CREATE', status: 500 });
  }
};