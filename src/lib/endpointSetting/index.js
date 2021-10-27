import EndpointSetting from '../../models/endpoint_setting';
import BallotError from '../errors/BallotError';

export const create = async (userId) => {
  try {
    return await EndpointSetting.create({ userId });
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_ENDPOINT_SETTING',
      message: err,
      statusCode: 500
    });
  }
};