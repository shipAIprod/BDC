import UserSettings from '../../models/user_settings';

const updateActivatingDate = async (userId, activatingDate = new Date()) =>
  await UserSettings.update({
    activatingDate: activatingDate.toISOString()
  }, {
    where: {
      userId
    }
  });

export default {
  updateActivatingDate: updateActivatingDate
};