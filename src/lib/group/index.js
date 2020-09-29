import Group from '../../models/group';
import UserGroup from '../../models/user_group';
import BallotError from '../../lib/errors/BallotError';
export const ADMIN_GROUP_NAME = 'Admin';

export const isAdmin = function(name) {
  return name === ADMIN_GROUP_NAME;
};

export const addUserToGroup = async ({ groupId, userId }) => {
  try {
    return await UserGroup.create({
      groupId,
      userId
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GROUP_CREATE', status: 500 });
  }
};

export const getGroupByName = async (name) => {
  try {
    return await Group.findOne({
      where: {
        name
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_GROUP_BY_NAME', status: 500 });
  }
};

export const createGroup = async (name) => {
  try {
    return await Group.create({
      name
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'GROUP_CREATE', status: 500 });
  }
};

export const deleteGroup = async (groupId) => {
  try {
    return await Group.destroy({
      where: {
        groupId
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'GROUP_DELETE', status: 500 });
  }
};