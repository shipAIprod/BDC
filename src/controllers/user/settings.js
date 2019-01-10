import Sequelize from 'sequelize';
import UserSettings from '../../models/user_settings';

const updateActivatingDate = async (userId, planLength) =>
  await UserSettings.update({
    activatingDate: (planLength === 'year') ? Sequelize.fn('DATE_ADD', (new Date()).toISOString().slice(0, 19).replace('T', ' '), Sequelize.literal('INTERVAL 11 MONTH')) : (new Date()).toISOString()
  }, {
    where: {
      userId
    }
  });

export default {
  updateActivatingDate: updateActivatingDate
};