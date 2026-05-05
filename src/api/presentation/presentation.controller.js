import passport from 'passport';
import { body as checkBody } from 'express-validator';

import * as settings from '../../controllers/presentation/settings';
import * as customPresentation from '../../controllers/presentation/custom';
import { getLinkInfo, upsertPresentationPageLink } from '../../controllers/poll/presentation';
import hashGen from 'hash.js';
import BallotError from '../../lib/errors/BallotError';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as userLib from '../../lib/users';
import * as userInfoLib from '../../lib/userInfo';
import * as pollLib from '../../lib/poll';
import * as brandingLib from '../../lib/branding';
import * as templateLib from '../../lib/template';
import track from '../../lib/providers/tracking';
import clients from '../event/clients';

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
  }, async (err, data) => {
    if (err) {
      return res.status(400).end();
    }
    const brandingUserId = await resolveBrandingUserId(req);
    if (!data && idType === 'poll' && req.userId) {
      settings.get({
        id: req.userId,
        idType: 'user'
      }, async (err, data) => {
        if (err) {
          return res.status(400).end();
        }
        const merged = await mergePresentationBrandingIntoPageSettings(data, brandingUserId);
        res.json(merged);
      });
    } else {
      const merged = await mergePresentationBrandingIntoPageSettings(data, brandingUserId);
      res.json(merged);
    }
  });
};

const resolveBrandingUserId = async (req) => {
  if (req.userId) return req.userId;
  if (req.pollId) {
    try {
      return await pollLib.get.pollOwner(req.pollId);
    } catch (e) {
      return null;
    }
  }
  return null;
};

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{8}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

const mergePresentationBrandingIntoPageSettings = async (settingsRaw, userId) => {
  if (!userId) return settingsRaw;
  let parsedSettings = {};
  try {
    parsedSettings = settingsRaw ? JSON.parse(settingsRaw) : {};
  } catch (e) {
    parsedSettings = {};
  }

  try {
    const branding = await brandingLib.getUserBrandingConfigByType(userId, 'presentation');
    if (!branding) return JSON.stringify(parsedSettings);

    if (branding.questionTextColor) {
      parsedSettings.fontColor = branding.questionTextColor;
    }
    if (branding.answerBackgroundColor) {
      parsedSettings.barColor = branding.answerBackgroundColor;
    }
    if (branding.fontFamily) {
      parsedSettings.fontFamily = branding.fontFamily;
    }
    if (branding.chartType) {
      parsedSettings.chartType = branding.chartType;
    }
    if (branding.darkMode !== undefined) {
      parsedSettings.darkMode = String(branding.darkMode) === 'true';
    }
    if (branding.showAudience !== undefined) {
      parsedSettings.showAudience = String(branding.showAudience) === 'true';
    }
    if (branding.logo) {
      parsedSettings.logo = branding.logo;
    }
    if (
      branding.selectedBackground &&
      HEX_COLOR_REGEX.test(branding.selectedBackground)
    ) {
      parsedSettings.backgroundColor = branding.selectedBackground;
      delete parsedSettings.backgroundImage;
    }
    if (
      branding.selectedBackground &&
      !HEX_COLOR_REGEX.test(branding.selectedBackground)
    ) {
      parsedSettings.backgroundImage = branding.selectedBackground;
      delete parsedSettings.backgroundColor;
    }
  } catch (e) {
    // ignore branding merge errors and return current settings
  }

  return JSON.stringify(parsedSettings);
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
  const viewModel = templateLib.getGeneralTemplateModel();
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
      groupQuestions: `${viewModel.basePath}presentation/poll/group-questions`,
      PPTAddinMainPage: `${viewModel.basePath}api/v1/ppt/main`,
      QRCodeLink: `${viewModel.basePath}api/v1/poll/qr-code/`,
      QRCodePresentationLink: `${viewModel.basePath}presentation/qr-code/`,
      authorizationPage: `${viewModel.basePath}api/v1/ppt/authorization`,
      editPoll: `${process.env.SERVER_ORIGIN}/poll/edit/`,
      resetPoll: `${viewModel.basePath}api/v1/poll/reset`,
      createPoll: `${process.env.SERVER_ORIGIN}/poll/create`,
      serverOrigin: process.env.SERVER_ORIGIN,
      userBase: `${viewModel.basePath}api/user`,
      pollBase: `${viewModel.basePath}api/poll/`,
      togglePollGroup: `${viewModel.basePath}presentation/poll/group/toggle`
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

export const getPollData = async (req, res, next) => {
  const notFoundError = new BallotError({
    id: 'GET_POLL_DATA',
    message: 'Poll not found',
    statusCode: 404
  });
  try {
    if (!req.pollId) throw notFoundError;

    const poll = req.userId
      ? await getPollDataByUserId(req.userId, req.pollId)
      : await pollLib.get.byId(req.pollId);

    if (!poll) throw notFoundError;

    res.json({
      pollInfo: poll
    });
  } catch (err) {
    next(err);
  }
};

const getPollDataByUserId = async (userId, pollId) => {
  if (!pollId) {
    const data = await pollLib.get.getActiveInfoByUserId(userId);
    if (!data.polls.length || !data.polls[0].id) {
      return null;
    }

    const poll = await pollLib.get.byId(data.polls[0].id);
    return poll || null;
  }

  const data = await pollLib.get.havePollAccess(pollId, userId);
  if (!data) return null;

  const poll = await pollLib.get.byId(pollId);
  return poll || null;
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
          await pollLib.update.assignPresentationBackground({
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

export const getNextPollId = async (req, res, next) => {
  const notFoundError = new BallotError({
    id: 'GET_NEXT_POLL_ID',
    message: 'Poll not found',
    statusCode: 404,
    skipSentry: true
  });
  try {
    if (!req.pollId) throw notFoundError;

    const nextPollId = req.query.pollGroupId
      ? await pollLib.get.getAdjacentPollByPollGroupId({
          pollId: req.pollId,
          pollGroupId: req.query.pollGroupId,
          next: true
        })
      : await pollLib.get.getAdjacentPollByPollId(req.pollId, true);

    if (!nextPollId) throw notFoundError;

    res.json({ nextPollId });
  } catch (err) {
    next(err);
  }
};

export const getPreviousPollId = async (req, res, next) => {
  const notFoundError = new BallotError({
    id: 'GET_PREVIOUS_POLL_ID',
    message: 'Poll not found',
    statusCode: 404,
    skipSentry: true
  });
  try {
    if (!req.pollId) throw notFoundError;

    const prevPollId = req.query.pollGroupId
      ? await pollLib.get.getAdjacentPollByPollGroupId({
          pollId: req.pollId,
          pollGroupId: req.query.pollGroupId,
          next: false
        })
      : await pollLib.get.getAdjacentPollByPollId(req.pollId, false);

    if (!prevPollId) throw notFoundError;

    res.json({ prevPollId });
  } catch (err) {
    next(err);
  }
};

export const getPollGroupQuestions = async (req, res, next) => {
  try {
    if (!req.pollId) {
      throw new BallotError({
        id: 'GET_POLL_GROUP_QUESTIONS',
        message: 'Poll id required',
        statusCode: 400,
      });
    }

    const questions = await pollLib.get.getPollGroupQuestionsByPollId(req.pollId);

    if (!questions) {
      throw new BallotError({
        id: 'GET_POLL_GROUP_QUESTIONS',
        message: 'Poll does not belong to a group',
        statusCode: 404,
        skipSentry: true,
      });
    }

    let isAttached = false;
    try {
      const poll = await pollLib.get.byId(req.pollId);
      if (poll && poll.userId) {
        const userInfo = await userInfoLib.get(poll.userId);
        const groups = (userInfo && userInfo.gamingPollGroups) || [];
        isAttached = groups.includes(questions.pollGroupId);
      }
    } catch (_) { /* non-critical */ }

    res.json({ ...questions, isAttached });
  } catch (err) {
    next(err);
  }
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

export const getLatestUserPoll = async (req, res, next) => {
  try {
    const pollData = await pollLib.get.latestPollByUserId(req.user.id);
    if (!pollData) {
      throw new BallotError({
        id: 'GET_LATEST_USER_POLL',
        message: 'Poll not found',
        statusCode: 404
      });
    }

    req.poll = pollData;
    next();
  } catch (err) {
    next(err);
  }
};

export const checkAndSetPoll = async (req, res, next) => {
  try {
    if ((req.poll || {}).id) return next();

    if (!req.body.id) {
      throw new BallotError({
        id: 'CHECK_AND_SET_POLL',
        message: 'Poll id not provided',
        statusCode: 404
      });
    }
    const pollData = await pollLib.get.byId(req.body.id);
    if (!pollData) {
      throw new BallotError({
        id: 'CHECK_AND_SET_POLL',
        message: 'Poll not found',
        statusCode: 404
      });
    }

    req.poll = pollData;
    next();
  } catch (err) {
    next(err);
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

export const togglePollGroupAttachment = async (req, res, next) => {
  try {
    const { pollGroupId, attach } = req.body;
    const userId = req.user.id;
    const accountName = req.user.accountName;

    if (!pollGroupId || typeof attach !== 'boolean') {
      throw new BallotError({
        id: 'TOGGLE_POLL_GROUP',
        message: 'pollGroupId and attach (boolean) are required',
        statusCode: 400,
      });
    }

    const userInfo = await userInfoLib.get(userId);
    const currentGroups = (userInfo && userInfo.gamingPollGroups) || [];

    let updatedGroups;
    if (attach) {
      updatedGroups = [...new Set([...currentGroups, pollGroupId])];
    } else {
      updatedGroups = currentGroups.filter((id) => id !== pollGroupId);
    }

    await userInfoLib.update({ userId, gamingPollGroups: updatedGroups });

    clients.broadcast('/user', accountName, 'pollGroup', {
      delta: true,
      set: { pollGroups: updatedGroups },
    });

    res.json({ pollGroups: updatedGroups });
  } catch (err) {
    next(err);
  }
};
