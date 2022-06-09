import controls from '../../controllers/gamification';
import BallotError from '../../lib/errors/BallotError';

const settings = (req, res) => {
  controls.getSettings(req.user.id, (err, data) => {
    if (err) {
      return res.status(400).end();
    }
    res.json(data);
  });
};

const hasGamifyEnabled = (req, res, next) => {
  try {
    const {
      user: {
        endpoint_settings: [{
          dataValues: {
            gamify,
            canGamify
          }
        }]
      }
    } = req;
    if (+canGamify !== 1 || !gamify) {
      throw new BallotError({
        message: 'Unauthorized to access gaming features',
        id: 'UNAUTHORIZED_GAME_FEATURES',
        statusCode: 401
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

export default {
  settings,
  hasGamifyEnabled
};