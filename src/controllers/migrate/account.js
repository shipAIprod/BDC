import * as userController from '../../api/users/users.controller';
import GroupController from '../group';
import getUser from "../user/get";

const addUserToGroup = async (body) => {
  const { groupName } = body;
  console.log('groupName', groupName, body);
  if (!groupName) return;
  const group = await GroupController.getGroupByName(groupName);
  const { userId } = body;
  await userController.addUserToGroup(group.groupId, userId);
};

const getAll = ({ groupName }) => groupName ? getUser.allUsersByGroup(groupName) : [];

export default {
  addUserToGroup,
  getAll
};
