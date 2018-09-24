import * as controller from '../../controllers/admin/deleteUser.js';

export const deleteUserInfo = async (req, res) => {
  const { userId } = req.params;
  const deleteOperations = [];

  deleteOperations.push(controller.deleteFromMediumTokens(userId));
  deleteOperations.push(controller.deleteFromEndpointSettings(userId));
  deleteOperations.push(controller.deleteFromPaymentLogs(userId));
  deleteOperations.push(controller.deleteFromPasswordResets(userId));
  deleteOperations.push(controller.deleteFromOnAirSchedules(userId));
  deleteOperations.push(controller.deleteFromNotifications(userId));
  deleteOperations.push(controller.deleteFromUserSettings(userId));
  deleteOperations.push(controller.deleteFromUserGroups(userId));
  deleteOperations.push(controller.deleteFromPolls(userId));
  deleteOperations.push(controller.deleteFromUser(userId)); // check this
  deleteOperations.push(controller.deleteFromPolls(userId));
  deleteOperations.push(controller.deleteUserInfo(userId));
  deleteOperations.push(controller.deletePollInformation(userId));

  try {
    const result = await Promise.all(deleteOperations);
    return res.json({ message: 'ok' });
  } catch (err) {
    console.log(err);
    return res.status(400).json({ error: 'Deletion error' });
  }
};
