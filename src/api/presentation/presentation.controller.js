import passport from 'passport';
import { body as checkBody } from 'express-validator';

import getPoll from '../../controllers/poll/getPoll';
import * as settings from '../../controllers/presentation/settings';
import * as customPresentation from '../../controllers/presentation/custom';
import { getLinkInfo, upsertPresentationPageLink } from '../../controllers/poll/presentation';
import hashGen from 'hash.js';
import model from '../../controllers/model/template';
import BallotError from '../../lib/errors/BallotError';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as userLib from '../../lib/users';
import * as pollLib from '../../lib/poll';
import track from '../../lib/providers/tracking';

export const getPresentationPage = async (req, res) => {
  if (!req.query.id && !req.query.eId) {
    return res.status(404).end();
  }
  if (!isNaN(Number(req.query.id))) {
    req.model = getPresentationPageModel({
      initPollId: req.query.id,
      options: {
        canStartStopPolls: true
      }
    });
    req.model.embed = false;
    await track({
      event_type: 'Presentation Page Load',
      event_properties: {
        pollId: req.query.id
      }
    });
    res.render(req.model.template, req.model);
  } else if (req.query.eId && req.query.eId.length === 64) {
    getLinkInfo({
      link: req.query.eId
    }, (err, data) => {
      req.model = getPresentationPageModel({
        initPollId: (data || {}).selectedPollId,
        options: data
      });
     req.model.embed = true;
      if (err) {
        req.model.template = 'presentation/2.0/expired';
      }
      res.render(req.model.template, req.model);
    });
  } else {
    return res.status(404).end();
  }
};

export const getPresentationPageSettings = (req, res) => {
  if (!req.pollId && !req.userId) {
    return res.status(400).end();
  }
  const idType = typeof req.pollId === 'number' ? 'poll' : 'user';

  settings.get({
    id: req.pollId || req.userId,
    idType,
  }, (err, data) => {
    if (err) {
      return res.status(400).end();
    }
    if (!data && idType === 'poll' && req.userId) {
      settings.get({
        id: req.userId,
        idType: 'user'
      }, (err, data) => {
        if (err) {
          return res.status(400).end();
        }
        res.json(data);
      });
    } else {
      res.json(data);
    }
  });
};

export const updatePresentationPageSettings = (req, res) => {
  if (!req.body.settings || (!req.pollId && !req.userId)) {
    return res.status(400).end();
  }
  const idType = typeof req.pollId === 'number' ? 'poll' : 'user';

  settings.save({
    id: req.pollId || req.userId,
    idType,
    settings: req.body.settings,
  });
  res.status(200).end();
};

export const presentationPageOldRoute = (req, res) => {
  let url = '../poll?';
  if (!req.params.id) {
    return res.status(404).end();
  }
  if (!isNaN(Number(req.params.id))) {
    url += `id=${req.params.id}`;
  } else if (req.params.id.length === 64) {
    url += `eId=${req.params.id}`;
  } else {
    return res.status(404).end();
  }
  return res.redirect(301, url);
};

const getPresentationPageModel = ({ initPollId, options = {}, mergeProps = {} }) => {
  const viewModel = model.get();
  Object.assign(viewModel, {
    ...mergeProps,
    options: JSON.stringify(options),
    initPollId,
    origin: '',
    pollSettingsLink: `${viewModel.basePath}presentation/poll/data`,
    environment: process.env.NODE_ENV,
    templateLinks: JSON.stringify({
      pollResults: `${viewModel.basePath}api/v1/poll/vote/percentages`,
      nextPoll: `${viewModel.basePath}presentation/poll/next`,
      previousPoll: `${viewModel.basePath}presentation/poll/prev`,
      startPoll: `${viewModel.basePath}presentation/poll/start`,
      stopPoll: `${viewModel.basePath}presentation/poll/stop`,
      pollData: `${viewModel.basePath}presentation/poll/data`,
      feedback: `${viewModel.basePath}presentation/poll/feedback`,
      userData: `${viewModel.basePath}presentation/user/data`,
      userLogo: `${viewModel.basePath}presentation/user/logo`,
      assignAsset: `${viewModel.basePath}presentation/asset/`,
      login: `${viewModel.basePath}presentation/login`,
      log: `${viewModel.basePath}api/v1/open/log`,
      customTemplate: `${viewModel.basePath}presentation/custom`,
      presentationLink: `${viewModel.basePath}presentation/poll/link`,
      presentation: `${viewModel.basePath}presentation/poll`,
      uploadImageLink: `${viewModel.basePath}api/v1/asset/image/`,
      pageSettings: `${viewModel.basePath}presentation/poll/page/settings`,
      PPTAddinMainPage: `${viewModel.basePath}api/v1/ppt/main`,
      QRCodeLink: `${viewModel.basePath}api/v1/poll/qr-code/`,
      QRCodePresentationLink: `${viewModel.basePath}presentation/qr-code/`,
      authorizationPage: `${viewModel.basePath}api/v1/ppt/authorization`,
      editPoll: `${process.env.SERVER_ORIGIN}/poll/edit/`,
      resetPoll: `${viewModel.basePath}api/v1/poll/reset`,
      createPoll: `${process.env.SERVER_ORIGIN}/poll/create`,
      serverOrigin: process.env.SERVER_ORIGIN,
      userBase: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user`,
      pollBase: `${process.env.AWS_API_GW_CTRL_API_URL}/api/poll/`
    }),
    template: 'presentation',
    login: 'presentation/2.0/login',
  });
  return viewModel;
};

export const authenticate = (req, res, next) => {
  if (!(req.token &&
        req.token.id) &&
      !(req.query.eId &&
      req.query.eId.length === 64)) {
    return res.status(401).end();
  }

  if (req.query.eId) {
    // Auth by hash
    getLinkInfo({
      link: req.query.eId
    }, (err, data) => {
      if (err) {
        if (req.route.path.indexOf('custom') !== -1) {
          return res.redirect('login');
        } else {
          return res.status(401).end();
        }
      }
      req.pollId = (!isNaN(Number(req.query.id)) && +req.query.id) || +data.selectedPollId;
      next();
    });
  } else if (req.token.id) {
    // Auth by userId
    req.userId = req.token.id;
    req.pollId = (!isNaN(Number(req.query.id)) && +req.query.id) || null;
    next();
  } else {
    res.status(401).end();
  }
};

export const getPollData = (req, res) => {
  if (!req.pollId) {
    return res.status(404).end();
  }

  if (req.userId) {
    getPollDataByUserId(req.userId, req.pollId, (err, data) => {
      if (err) {
        return res.status(404).end();
      }
      res.json({
        pollInfo: data
      });
    });
  } else {
    getPollDataByPollId(req.pollId, (err, data) => {
      if (err) {
        return res.status(404).end();
      }
      res.json({
        pollInfo: data
      });
    });
  }
};

const getPollDataByUserId = (userId, pollId, cb) => {
  if (!pollId) {
    getPoll.getActiveInfoByUserId(userId, (err, data) => {
      if (err || !data.polls.length || !data.polls[0].id) {
        return cb(true);
      }
      getPollDataByPollId(data.polls[0].id, (err, data) => {
        if (err || !data) {
          return cb(true);
        }
        cb(null, data);
      });
    });
  } else {
    getPoll.havePollAccess(pollId, userId, (err, data) => {
      if (err || !data) {
        return cb(true);
      }
      getPollDataByPollId(pollId, (err, data) => {
        if (err || !data) {
          return cb(true);
        }
        cb(null, data);
      });
    });
  }
};

const getPollDataByPollId = (pollId, cb) => {
  getPoll.getPollByPollId(pollId, (err, data) => {
    if (err || !data) {
      return cb(true);
    }
    cb(null, data);
  });
};

// This is a hack middleware until BAL-1401 is completed
export const getUserId = (req, res, next) => {
  req.body.pollId = req.pollId;
  if (req.userId) {
    userLib.userInfoDeprecated(req.userId, (err, user) => {
      if (err || !user) {
        return res.status(404).end();
      }
      req.user = user;
      next();
    });
  } else if (req.pollId) {
    userLib.getUserByPollId(req.pollId, (err, user) => {
      if (err || !user) {
        return res.status(404).end();
      }
      req.user = user;
      next();
    });
  } else {
    return res.status(404).end();
  }
};

export const getUserData = async (req, res, next) => {
  try {
    const {
      userId,
      pollId
    } = req;

    if (!userId && !pollId) {
      throw new BallotError({ id: 'PRESENTATION_GET_USER_DATA_INVALID', statusCode: 400 });
    }

    const user = await userLib[(userId) ? 'getBasicInfoByUserId' : 'getBasicInfoByPollId'](userId ? userId : pollId);
    if (!user) {
      throw new BallotError({ id: 'PRESENTATION_GET_USER_DATA_NOT_FOUND', statusCode: 404 });
    }
    res.json(user);
  } catch (e) {
    next(e);
  }
};

const supportedAssetTypes = ['logo', 'presentationBackground'];
export const assignAsset = [
  checkBody('assetPath').custom((value) =>
    (typeof value === 'string' && value !== '') || value === null
  ),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        params: {
          assetType: type
        },
        body: {
          assetPath
        },
        user: {
          id: userId
        },
        pollId
      } = req;
      if (!supportedAssetTypes.includes(type)) {
        throw new BallotError({
          message: 'Unknown asset type',
          id: 'ASSIGN_ASSET',
          statusCode: 400
        });
      }
      switch (type) {
        case 'logo':
          await userLib.setUserLogo(assetPath, userId);
          break;
        case 'presentationBackground':
          await pollLib.assignPresentationBackground({
            assetPath,
            pollId
          });
          break;
      }
      res.sendStatus(200);
    } catch (e) {
      next(e);
    }
  }
];

export const getNextPollId = (req, res) => {
  if (!req.pollId) {
    return res.status(400).end();
  }
  getPoll.getAdjacentPollByPollId(req.pollId, (err, nextPollId) => {
    if (err || !nextPollId) {
      return res.status(404).end();
    }
    res.json({
      nextPollId
    });
  });
};

export const getPreviousPollId = (req, res) => {
  if (!req.pollId) {
    return res.status(400).end();
  }
  getPoll.getAdjacentPollByPollId(req.pollId, (err, prevPollId) => {
    if (err || !prevPollId) {
      return res.status(404).end();
    }
    res.json({
      prevPollId
    });
  }, false);
};

export const savePresentationPageLink = (req, res) => {
  if (!req.body.id || isNaN(Number(req.body.id)) ||
     typeof req.body.canStartStopPolls !== 'boolean' ||
     typeof req.body.restrictToCurrentPoll !== 'boolean' ||
     !req.body.expirationDays || isNaN(Number(req.body.expirationDays))) {
    return res.status(400).json({error: 'Missing data'});
  }
  req.body.link = hashGen.sha256().update(`${req.body.id}${new Date().getTime()}`).digest('hex');

  upsertPresentationPageLink(req.body, (err) => {
    let status = 200;
    if (err) {
      status = 400;
    }
    res.status(status).end();
  });
};

export const getPresentationPageLink = (req, res) => {
  if (!req.query.id || isNaN(Number(req.query.id))) {
    return res.status(400).json({error: 'Missing poll id'});
  }
  getLinkInfo({
    pollId: req.query.id
  }, (err, data) => {
    if (err) {
      return res.json({});
    }
    res.json(data);
  });
};

export const getPresentationLoginPage = (req, res) => {
  req.model = getPresentationPageModel({
    initPollId: -1,
    options: {
      canStartStopPolls: true
    }
  });
  res.render(req.model.login, req.model);
};

export const getCustomPresentationPage = (req, res) => {
  customPresentation.getTemplateName(req.user.id, (err, templateName) => {
    if (err || !templateName) {
      return res.status(400).end();
    }

    req.model = getPresentationPageModel({
      initPollId: req.pollId,
      options: {
        canStartStopPolls: true
      }
    });
    res.render(templateName, req.model);
  });
};

export const presentationLogin = (req, res, next) => {
  passport.authenticate('local', (err, user) => {
    if (!err && user) {
      req.user = user;
      next();
    } else {
      res.status(401).end();
    }
  })(req, res, next);
};

export const getLatestUserPoll = (req, res, next) => {
  getPoll.getLatestPollByUserId(req.user.id, (err, pollData) => {
    if (err || !pollData) {
      return res.status(400).end();
    }
    req.poll = pollData;
    next();
  });
};

export const checkAndSetPoll = async (req, res, next) => {
  if (req.poll && req.poll.id) {
    next();
  } else if (req.body.id) {
    getPoll.getPollByPollId(req.body.id, (err, pollData) => {
      if (err || !pollData) {
        return res.status(400).end();
      }
      req.poll = pollData;
      next();
    }, false);
  }
};

export const setGetPresentationLink = (req, res) => {
  upsertPresentationPageLink({
    id: req.poll.id,
    canStartStopPolls: true,
    restrictToCurrentPoll: false,
    expirationDays: 99999,
    link: hashGen.sha256().update(`${req.poll.id}${new Date().getTime()}`).digest('hex')
  }, (err) => {
    if (err) {
      return res.status(400).end();
    }
    getLinkInfo({
      pollId: req.poll.id
    }, (e, data) => {
      if (e) {
        return res.json({});
      }
      res.json(data);
    });
  });
};
