import * as userController from '../../api/users/users.controller';
import GroupController from '../../controllers/group';
import getUser from "../user/get";

const insertUserGroup = async (body) => {
  const group = await GroupController.getGroupByName('Ace');
  const { userId } = body;
  await userController.insertUserGroup(group.groupId, userId);
};

const getAll = () => getUser.allUsersByGroup('Ace');

export default {
  insertUserGroup,
  getAll
};
