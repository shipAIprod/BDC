import Template from '../../models/template';
import BallotError from '../errors/BallotError';

export const getAll = async () => {
  try {
    return await Template.findAll({
      where: {
        hidden: false
      },
      raw: true
    });
  } catch (err) {
    throw new BallotError({
      id: 'GET_ALL_TEMPLATES',
      message: err,
      statusCode: 500
    });
  }
};