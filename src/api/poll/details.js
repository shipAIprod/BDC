import * as pollLib from '../../lib/poll';

export const getPollFromRDS = async (req, res, next) => {
  try {
    const poll = await pollLib.get.byIdAndUserId(req.params.id, req.user.id);
    res.send(poll);
  } catch (err) {
    next(err);
  }
};
