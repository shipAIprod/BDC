import User from '../../models/user';
import Stream from '../../models/stream';
import PresetTrigger from '../../models/preset_trigger';
import BallotError from '../errors/BallotError';

export const getStream = async (id) => {
  try {
    const {
      channelArn,
      preset_triggers: presetTriggers
    } = await Stream.findOne({
      where: {
        id
      },
      include: [
        PresetTrigger
      ]
    });
    return {
      id,
      channelArn,
      presetTriggers
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_STREAM_CHANNEL',
      statusCode: 500
    });
  }
};