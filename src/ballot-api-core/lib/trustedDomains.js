import TrustedDomain from '../../models/trusted_domain';
import BallotError from './BallotError';

export const getAll = async () => {
  try {
    const domains = await TrustedDomain.findAll({
      raw: true,
    });
    return domains;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ALL_TRUSTED_DOMAINS',
      statusCode: 500,
    });
  }
};
