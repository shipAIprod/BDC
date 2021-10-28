import View from '../../models/view';
import BallotError from '../errors/BallotError';

export const create = async ({ userId, type, name }) => {
  try {
    return await View.create({ userId, type, name });
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_VIEW',
      message: err,
      statusCode: 500
    });
  }
};