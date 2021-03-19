import * as pollLib from '../../lib/poll';

export const getLatestPollQuestions = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const pollQuestions = await pollLib.get.latestPollQuestions(userId);
    res.send(pollQuestions);
  } catch (err) {
    next(err);
  }
};
