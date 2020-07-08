import BallotError from '../errors/BallotError';
import UserSettings from '../../models/user_settings';

export const updateByUserId = async ({ userId, data }) => {
  try {
    return await UserSettings.update(data, {
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'USER_SETTINGS_UPDATE_BY_ID',
      statusCode: 500
    });
  }
};