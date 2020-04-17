import controller from '../../api/registration/controller';
import * as userController from '../../api/users/users.controller';
import resourceLimitController from '../../controllers/responseLimit';
import accountController from '../../controllers/migrate/account';

const addUserToGroup = async (req, res, next) => {
  try {
    await accountController.addUserToGroup(req.body);
    next();
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

const getAll = async (req, res) => {
  try {
    const users = await accountController.getAll(req.params);
    res.json(users);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

const outputSuccess = (req, res) => res.json({ name: req.body.name, id: req.body.userId });

const createAccount = [
  userController.create,
  controller.giveInitialAccountName,
  userController.setEventCode,
  addUserToGroup,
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
