import UserSettings from '../../models/user_settings';

const expirationTime = (30 * 24 * 60 * 60 * 1000) - (2 * 60 * 60 * 1000); // 30 days - 2 hours

const getTimeToExpiry = async (userId) => {
  const { activatingDate } = await UserSettings.findOne({
    where: {
      userId
    },
    raw: true
  });

  return expirationTime - (Date.now() - (new Date(activatingDate)).getTime());
};

export default {
  getTimeToExpiry
};