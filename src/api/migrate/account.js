import controller from '../../api/registration/controller';
import * as userApi from '../../api/users';
import resourceLimitController from '../../controllers/responseLimit';
import accountController from '../../controllers/migrate/account';

const addUserToGroup = async (req, res, next) => {
  try {
    await accountController.addUserToGroup(req.data);
    next();
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const users = await accountController.getAll(req.params);
    res.json(users);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

const outputSuccess = (req, res) => res.json({ name: req.data.name, id: req.data.userId });

const createAccount = [
  userApi.create,
  controller.giveInitialAccountName,
  userApi.setEventCode,
  addUserToGroup,
  controller.setDefaultTemplates,
  controller.setInitialTours,
  controller.giveInitialPlan,
  resourceLimitController.setPlanResponseLimit,
  userApi.saveUserInfo,
  controller.insertUserSettings,
  controller.insertEndpointSettings,
  controller.addDefaultView,
  outputSuccess
];

export default {
  create: createAccount,
  getAll
};
