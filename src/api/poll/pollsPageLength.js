import userSettings from '../../controllers/user/settings';
import BallotError from '../../lib/errors/BallotError';

export const get = async (req, res, next) => {
  try {
    const length = await userSettings.pollsPerPage.get(req.user.id); // update
    res.json(length || null);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const { length } = req.body;
    if (typeof length !== 'number') {
      throw new BallotError({
        id: 'UPDATE_POLLS_PAGE_LENGTH',
        message: 'Missed length parameter',
        statusCode: 400
      });
    }

    await userSettings.pollsPerPage.update(req.user.id, length);
    res.sendStatus(200);
  } catch (err) {
    next(err);
  }
};
