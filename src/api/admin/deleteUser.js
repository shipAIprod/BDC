import * as controller from '../../controllers/admin/deleteUser.js';
import * as userAccount from './userAccount.js';
import * as userController from '../../controllers/admin/userControls';

// const deleteUserTour = (req, res, next) => {
//   const userId = req.body.userId;
//   controller.deleteFromUserTours(userId, (error) => {
//     if (error) {
//       return userAccount.errorResponse(res, error);
//     }
//     next();
//   });
// };
//
// const deleteUserTemplates = (req, res, next) => {
//   let userId = req.body.userId;
//   userController.removeTemplates(userId, (error) => {
//     if (error) {
//       return userAccount.errorResponse(res, error);
//     }
//     next();
//   });
// };
//
export const deleteUserNotifications = async (req, res, next) => { // works
  const { userId } = req.body;
  try {
    const result = await controller.deleteFromNotifications(userId);
    return res.json(result);
  } catch (err) {
    return res.status(400).json(err);
  }
//   controller.deleteFromNotifications(userId, (error) => {
//     if (error) {
//       return userAccount.errorResponse(res, error);
//     }
//     next();
//   });
};
//
export const deleteUserGroup = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromUserGroups(userId);
  return res.json(result);
};

export const deleteUserPayments = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromPaymentLogs(userId);
  return res.json(result);
};

export const deleteUserEndpoints = async (req, res, next) => { // works
  const { userId } = req.body;
  try {
    const result = await controller.deleteFromEndpointSettings(userId);
    return res.json(result);
  } catch (err) {
    return res.status(400).json(err);
  }
};

export const deleteUserPollsRDS = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromPolls(userId);
  return res.json(result);
};

export const deleteUserPollInfoRDS = async (req, res, next) => {
  const { userId } = req.body;
  const result = await controller.deletePollInformation(userId);
  return res.json(result);
};

export const deleteUserTokens = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromMediumTokens(userId);
  return res.json(result);
};

export const deleteOnAirSchedules = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromOnAirSchedules(userId);
  return res.json(result);
};

export const deletePasswordResets = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromPasswordResets(userId);
  return res.json(result);
};

export const deleteUserSettings = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromUserSettings(userId);
  return res.json(result);
};

export const deleteAccountInfo = async (req, res, next) => { // works
  const { userId } = req.body;
  const result = await controller.deleteFromUser(userId);
  return res.json(result);
};
//
// // delete from DDB
//
// const deleteUserFeedback = (req, res, next) => {
//   const userId = req.body.userId;
//   controller.findAndDeleteFromFeedback(userId, (error) => {
//     if (error) {
//       return userAccount.errorResponse(res, error);
//     }
//     next();
//   });
// };
//
const deleteActivePolls = (req, res, next) => {
  const userId = req.body.userId;
  controller.deleteActivePollFromDDB(userId, (error) => {
    if (error) {
      return userAccount.errorResponse(res, error);
    }
    next();
  });
};
//
// const deleteUserInfo = (req, res, next) => {
//   const userId = req.body.userId;
//   controller.deleteFromUserInfo(userId, (error) => {
//     if (error) {
//       return userAccount.errorResponse(res, error);
//     }
//     res.status(200).end();
//   });
// };
//
export const deleteUser = () => {
  return [concurrentOperations, deleteUserPollInfoRDS, /*deleteUserPollsRDS, deleteUserSettings, deleteAccountInfo, deleteUserInfo*/];
};
//
// //concurrentOperations,
//
function concurrentOperations(req, res, next) {
  const operations = [/*deleteUserTokens, deleteUserPayments, deletePasswordResets, deleteOnAirSchedules, deleteUserNotifications, deleteUserGroup, deleteUserEndpoints, deleteUserTemplates, deleteUserFeedback,*/ deleteActivePolls];
  let numOperations = operations.length;
  let errorStatus = false;
  for(let i = 0; i < numOperations; ++i) {
    operations[i](req, res, finishedOperation);
  }

  function finishedOperation(err) {
    if(errorStatus) return;
    if(err) {
      errorStatus = true;
      return res.status(400).end();
    }
    if(--numOperations > 0) return;
  }
  next();
}
