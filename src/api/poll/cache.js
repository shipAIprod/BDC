import BallotError from '../../lib/errors/BallotError';

export const invalidate = async (req, res, next) => {
  try {
    const { pollId, enable } = req.body;
    if (!pollId) {
      throw new BallotError({
        id: 'ACTIVATE_WEB',
        message: 'Missing pollId',
        statusCode: 400
      });
    }

    res.sendStatus(200);
  } catch (err) {
    next(err);
  }
};
