import * as pollLib from '../../lib/poll';

export const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await pollLib.get.pollAnalytics(req.params.id);
    res.json(analytics);
  } catch (err) {
    next(err);
  }
};
