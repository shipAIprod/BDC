import GroupController from '../group';
import getUser from "../user/get";
import * as groupLib from '../../lib/group';

const addUserToGroup = async (body) => {
  const { groupName } = body;
  if (!groupName) return;
  const group = await GroupController.getGroupByName(groupName);
  const { userId } = body;
  await groupLib.addUserToGroup({
    groupId: group.groupId,
    userId
  });
};

const getAll = ({ groupName }) => groupName ? getUser.allUsersByGroup(groupName) : [];

export default {
  addUserToGroup,
  getAll
};
