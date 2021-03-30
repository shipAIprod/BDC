import * as pollLib from '../../lib/poll';

export const getPollTotalCount = async (req, res, next) => {
  try {
    const { filter, question } = req.query;
    const count = await pollLib.get.totalPollCount({
      userId: req.user.id,
      filter,
      question
    });

    res.json({ count });
  } catch (err) {
    next(err);
  }
};
