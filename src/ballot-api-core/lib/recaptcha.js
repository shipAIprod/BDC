import axios from 'axios';
import BallotError from './BallotError';

const verify = async (token) => {
  try {
    const { data } = await axios.post(
      'https://www.google.com/recaptcha/api/siteverify',
      {},
      {
        params: {
          secret: process.env.GRECAPTCHA_SECRET_KEY,
          response: token,
        },
      },
    );
    return data;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'RECAPTCHA_VERIFY',
      statusCode: 500,
    });
  }
};

const checkVoteRecaptchaToken = async (token) => {
  const { success, action, score } = await verify(token);
  if (!success || action !== 'vote' || score < 0.3) {
    // @todo: increase in future or migrate to another service
    throw new BallotError({
      message: 'Possible BOT/FAKE request',
      id: 'WEB_VOTING_CHECK_VOTE_RECAPTCHA',
      statusCode: 400,
    });
  }
};

export { verify, checkVoteRecaptchaToken };
