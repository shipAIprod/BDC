import UserSettings from '../../models/user_settings';
import User from '../../models/user';

const expirationTime = (30 * 24 * 60 * 60) - (2 * 60 * 60); // 30 days - 2 hours

const getTimeToExpiry = async (userId) => {
  const { activatingDate } = await UserSettings.findOne({
    where: {
      userId
    },
    raw: true
  });

  const timeToExpiryInSeconds = expirationTime + Math.round((new Date(activatingDate)).getTime() / 1000) - Math.round(Date.now() / 1000);

  return timeToExpiryInSeconds > 0 ? timeToExpiryInSeconds : 0;
};

const getPlanId = async (userId) =>
  await User.findOne({
    where: {
      userId
    },
    raw: true
  })
  .then((data) => data === null ? null : data.planId);

export default {
  getTimeToExpiry,
  getPlanId
};
