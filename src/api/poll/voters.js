import getVotersByPollId from '../../controllers/poll/DDB/getVoters';

const getVoters = async (req, res, next) => {
  try {
    const { pollId } = req.params;
    const { source } = req.query;
    const voters = await getVotersByPollId(pollId, source);
    res.send(voters.Items);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export default getVoters;

