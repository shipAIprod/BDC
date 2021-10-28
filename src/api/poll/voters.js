import * as pollLib from '../../lib/poll';

export const getVoters = async (req, res, next) => {
  try {
    const {
      params: {
        pollId
      },
      query: {
        source
      }
    } = req;
    const voters = await pollLib.get.getVotersByPollId(pollId, source);
    res.send(voters);
  } catch (err) {
    next(err);
  }
};
