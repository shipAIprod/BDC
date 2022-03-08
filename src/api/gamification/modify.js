import controls from '../../controllers/gamification';
import BallotError from '../../lib/errors/BallotError';

const enable = async (req, res, next) => {
  try {
    const {
      body: {
        state
      },
      user: {
        id: userId
      }
    } = req;
    if (typeof state !== 'boolean') {
      throw new BallotError({
        id: 'ENABLE_GAME',
        message: 'Missing parameters',
        statusCode: 400
      });
    }
    await controls.enable({
      gamify: state,
      userId
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

const leaderboardEnable = (req, res) => {
  if (typeof req.body.state !== 'boolean') {
    return res.status(400).end();
  }
  controls.leaderboardEnable(req.body.state, req.user.id, (err) => {
    err && console.log('Failed to enable gamification leaderboard:', err);
    res.status(err ? 400 : 200).end();
  });
};

const getSettings = async (req, res, next) => {
  try {
    res.send(await controls.getSettings(req.user.id));
  } catch (err) {
    next(err);
  }
};

const updateAuthSettings = async (req, res, next) => {
  try {
    const {
      body: {
        email,
        passwordFree,
        facebook,
        google,
        microsoft
      },
      user: {
        id: userId
      }
    } = req;
    res.send(await controls.updateAuthenticationMethods({
      userId,
      email,
      passwordFree,
      facebook,
      google,
      microsoft
    }));
  } catch (err) {
    next(err);
  }
};

export default {
  enable,
  leaderboardEnable,
  getSettings,
  updateAuthSettings
};