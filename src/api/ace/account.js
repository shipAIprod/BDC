import controller from '../../api/registration/controller';
import * as userController from '../../api/users/users.controller';
import resourceLimitController from '../../controllers/responseLimit';
import aceController from '../../controllers/ace/account';

const insertUserGroup = async (req, res, next) => {
  try {
    await aceController.insertUserGroup(req.body);
    next();
  } catch (error) {
    return res.status(400).json('Failed to insert into user_groups table');
  }
};

const getAll = async (req, res) => {
  try {
    const users = await aceController.getAll();
    return res.json(users);
  } catch (error) {
    return res.status(400).json('Failed to get Ace accounts');
  }
};

const outputSuccess = (req, res) => res.json({ name: req.body.name });

const createAccount = [
  userController.create,
  controller.giveInitialAccountName,
  userController.setEventCode,
  insertUserGroup,
  controller.setDefaultTemplates,
  controller.setInitialTours,
  controller.giveInitialPlan,
  resourceLimitController.insertInitialPlanResponseLimit,
  controller.insertUserSettings,
  controller.insertEndpointSettings,
  controller.addDefaultView,
  outputSuccess
];

export default {
  create: createAccount,
  getAll
};
