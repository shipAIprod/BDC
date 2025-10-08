import AuthenticationUser from '../../../models/authentication_user';
import BallotError from '../../errors/BallotError';

export const getVoterInfo = async (voterId) => {
  try {
    const user = await AuthenticationUser.findByPk(voterId);
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_INFO',
      statusCode: 500,
    });
  }
};
