import BallotError from '../errors/BallotError';
import PollSettings from '../../models/poll_settings';

export const updateByPollId = async ({ pollId, data }) => {
  try {
    return await PollSettings.update(data, {
      where: {
        pollId
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'POLL_SETTINGS_UPDATE_BY_ID',
      statusCode: 500
    });
  }
};