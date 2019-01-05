import UserSettings from '../../models/user_settings';

const expirationTime = (30 * 24 * 60 * 60 * 1000) - (2 * 60 * 60 * 1000); // 30 days - 2 hours

const getTimeToExpiry = async (userId) => {
  const { activatingDate } = await UserSettings.findOne({
    where: {
      userId
    },
    raw: true
  });

  const timeToExpiryInMilliseconds = expirationTime + (new Date(activatingDate)).getTime() - Date.now();

  return timeToExpiryInMilliseconds > 0 ? timeToExpiryInMilliseconds : 0;
};

export default {
  getTimeToExpiry
};
