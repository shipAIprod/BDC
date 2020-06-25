import GroupController from '../group';
import getUser from "../user/get";

const userGroupLib = require('../../lib/userGroups');

const addUserToGroup = async (body) => {
  const { groupName } = body;
  if (!groupName) return;
  const group = await GroupController.getGroupByName(groupName);
  const { userId } = body;
  await userGroupLib.addUserToGroup(group.groupId, userId);
};

const getAll = ({ groupName }) => groupName ? getUser.allUsersByGroup(groupName) : [];

export default {
  addUserToGroup,
  getAll
};
