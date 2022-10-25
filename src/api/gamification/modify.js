import { body as checkBody } from 'express-validator';
import controls from '../../controllers/gamification';
import BallotError from '../../lib/errors/BallotError';
import handleValidationErrors from '../../lib/handleValidationErrors';
import clients from '../event/clients';
const scoringAlgorithmOptions = ['none', 'points', 'pointsAndTiming'];

const enable = [
  checkBody('state').isBoolean().toBoolean(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: {
          state
        },
        user: {
          id: userId
        }
      } = req;
      await controls.enable({
        gamify: state,
        userId
      });
      res.sendStatus(200);
    } catch (e) {
      next(e);
    }
  }
];

const leaderboardEnable = [
  checkBody('state').isBoolean().toBoolean(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: {
          state
        },
        user: {
          id: userId
        }
      } = req;
      await controls.leaderboardEnabled({
        userId,
        enabled: state
      });
      res.sendStatus(200);
    } catch (e) {
      next(e);
    }
  }
];

const getSettings = async (req, res, next) => {
  try {
    res.send(await controls.getSettings(req.user.id));
  } catch (err) {
    next(err);
  }
};

const updateAuthSettings = [
  checkBody('email').isBoolean().toBoolean(),
  checkBody('passwordFree').isBoolean().toBoolean(),
  checkBody('facebook').isBoolean().toBoolean(),
  checkBody('google').isBoolean().toBoolean(),
  checkBody('microsoft').isBoolean().toBoolean(),
  handleValidationErrors,
  async (req, res, next) => {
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
  }
];

const updateScoringAlgorithm = [
  checkBody('algorithm').isString().not().isEmpty().custom((value) => scoringAlgorithmOptions.includes(value)),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: {
          algorithm
        },
        user: {
          id: userId
        }
      } = req;
      res.send(await controls.updateScoringAlgorithm({
        userId,
        algorithm
      }));
    } catch (e) {
      next(e);
    }
  }
];

const updateAttachedPollGroups = [
  checkBody('pollGroups').isArray(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: {
          pollGroups
        },
        user: {
          id: userId,
          accountName
        }
      } = req;
      await controls.updateAttachedPollGroups({
        userId,
        pollGroups
      });
      clients.broadcast('/user', accountName, 'pollGroup', {
        delta: true,
        set: [{
          action: 'attached',
          pollGroups
        }]
      });
      res.send();
    } catch (e) {
      next(e);
    }
  }
];

const updateLogo = [
  checkBody('url').isString().not().isEmpty(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: {
          url
        },
        user: {
          id: userId
        }
      } = req;
      res.send(await controls.updateLogo({
        userId,
        url
      }));
    } catch (e) {
      next(e);
    }
  }
];

const updateAdEmbed = [
  checkBody('embed').isString().not().isEmpty(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: {
          embed
        },
        user: {
          id: userId
        }
      } = req;
      res.send(await controls.updateAdEmbed({
        userId,
        embed
      }));
    } catch (e) {
      next(e);
    }
  }
];


export default {
  enable,
  leaderboardEnable,
  getSettings,
  updateAuthSettings,
  updateScoringAlgorithm,
  updateAttachedPollGroups,
  updateLogo,
  updateAdEmbed
};
