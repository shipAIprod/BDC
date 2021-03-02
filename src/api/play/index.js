import { URLSearchParams } from 'url';
import getPoll from '../../controllers/poll/getPoll';
import model from '../../controllers/model/template';
import customTemplates from '../../config/templates/custom';
import User from '../../models/user';
import * as userLib from '../../lib/users';
import * as webPollLib from '../../lib/webPoll';
import * as userInfoDDBLib from '../../lib/userInfo';
import track from '../../lib/providers/tracking';

import FeaturesController from '../../controllers/user/feature';
import BallotError from '../../lib/errors/BallotError';

/**
  * Supported Routes:
  * /:pollId
  * /:accountName
  * /:accountName/:pollId
  * /:accountName/login
  * /:accountName/terms
  * /:accountName/leaderboard
  * /:accountName/:pollId/message
  */
export const checkInputParams = (req, res, next) => {
  try {
    if (!Number.isNaN(Number(req.params.firstParam))) {
      // Static link -> /play/:pollId
      req.pollId = Number(req.params.firstParam);
      req.playState = 'static';
    } else {
      if (req.params.firstParam === 'preview') {
        req.playState = 'preview';
      } else if (typeof req.params.secondParam === 'undefined') {
        // Dynamic link (active poll) /play/:accountName
        req.accountName = req.params.firstParam;
        req.playState = 'dynamic';
      } else {
        req.accountName = req.params.firstParam;
        if (!Number.isNaN(Number(req.params.secondParam))) {
          if (req.params.thirdParam && req.params.thirdParam.toLowerCase().trim() === 'message') {
            req.pollId = Number(req.params.secondParam);
            req.playState = 'CTA';
          } else {
            // Next link /play/:accountName/:pollId
            req.pollId = Number(req.params.secondParam);
            req.playState = 'nextPoll';
          }
        } else if (req.params.secondParam.toLowerCase().trim() === 'login') {
          req.playState = 'login';
        } else if (req.params.secondParam.toLowerCase().trim() === 'leaderboard') {
          req.playState = 'leaderboard';
        } else if (req.params.secondParam.toLowerCase().trim() === 'forgot-password') {
          req.playState = 'forgot-password';
        } else if (req.params.secondParam.toLowerCase().trim() === 'reset-password') {
          req.playState = 'reset-password';
        } else if (req.params.secondParam.toLowerCase().trim() === 'audienceqa') {
          req.playState = 'audienceQA';
        } else if (typeof customTemplates.play[req.accountName] === 'object' &&
                   typeof customTemplates.play[req.accountName][req.params.secondParam] === 'string') {
          req.playState = 'custom';
          req.templateName = customTemplates.play[req.accountName][req.params.secondParam];
        } else {
          return res.status(404).end();
        }
      }
    }
    next();
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const getSearchString = ({ e, intro, h, group }) => {
  const queryParameters = {};
  typeof intro !== 'undefined' && (queryParameters.intro = 1);
  typeof e !== 'undefined' && (queryParameters.e = e);
  typeof group !== 'undefined' && (queryParameters.group = group);
  h === '1' && (queryParameters.h = h);
  return new URLSearchParams(queryParameters);
};

export const loadPlayView = (req, res, next) => {
  try {
    req.viewModel = model.get();
    const { e, intro, h } = req.query;
    const activeLinkParams = getSearchString(req.query);
    const introString = typeof intro !== 'undefined' ? '?intro=1' : '';
    Object.assign(req.viewModel, {
      viewType: req.playState,
      embedClass: typeof e !== 'undefined' ? 'embed embedmode' : '',
      headerClass: h !== '1' ? 'no-header' : '',
      introClass: typeof intro !== 'undefined' ? 'withintro' : '',
      accountName: req.accountName,
      dynamicLink: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${req.accountName}${introString}`,
      activeLinkParams: `${activeLinkParams}`,
      gamify: req.gamify
    });
  
    if (req.gamify.enabled) {
      req.viewModel.gamificationLinks = model.getGamificationLinks(req.accountName);
    }
  
    switch (req.playState) {
      case 'preview':
        req.viewModel.gamify = false;
        return getTemplatePreviewView(req, res);
      case 'login':
        return loadLoginTemplate(req, res);
      case 'forgot-password':
        return loadForgotPasswordTemplate(req, res);
      case 'reset-password':
        return loadResetPasswordTemplate(req, res);
      case 'leaderboard':
        return loadLeaderboardTemplate(req, res);
      case 'audienceQA':
        return loadAudienceTemplate(req, res);
      case 'static':
        req.viewModel.gamify = false;
      case 'nextPoll':
      case 'dynamic':
        return loadPlayTemplate(req, res);
      case 'CTA':
        return loadCTATemplate(req, res);
      case 'custom':
        return loadCustomTemplate(req, res);
    }
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

export const getUserVoteLink = (req, res, next) => {
  try {
    let userVoteLink = `${process.env.AWS_API_GW_CTRL_API_URL}/user/`;
    switch (req.params.authMethod) {
      case 'email':
        userVoteLink += 'e/votes';
      break;
      case 'facebook':
        userVoteLink += 's/votes';
      break;
      default:
        userVoteLink = '';
      break;
    }
    res.json({userVoteLink});
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

export const routeByEventCode = async (req, res, next) => {
  try {
    const { eventCode } = req.params;
    const { eId } = req.query;
    const { accountName, userId } = await User.findOne({
      attributes: ['accountName', 'userId'],
      where: {
        eventCode
      },
      raw: true
    });
    if (!accountName || !userId) {
      res.status(400).end();
    } else {
      const audienceQaEnabled = await isAudienceQaEnabled(userId);
      const activePoll = await getPoll.hasActivePollAsync(userId);
      if (!activePoll && audienceQaEnabled) {
        res.redirect(
          `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}/audienceQa${eId ? `?eId=${eId}` : '' }`
        );
      } else {
        res.redirect(
          `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}?h=1${eId ? `&eId=${eId}` : '' }`
        );
      }
    }
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const loadForgotPasswordTemplate = (req, res, next) => {
  try {
    if (!req.gamify.enabled) {
      return res.sendStatus(404);
    }
    req.viewModel.backgroundURI = 'static/img/fuse-bg.jpg';
    req.viewModel.logoURI = 'static/img/logo-fuse.png';
    req.viewModel.templateName = 'forgot';
  
    res.render(req.viewModel.templateName, req.viewModel);
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const loadResetPasswordTemplate = (req, res, next) => {
  try {
    if (!req.gamify.enabled) {
      return res.sendStatus(404);
    }
    req.viewModel.backgroundURI = 'static/img/fuse-bg.jpg';
    req.viewModel.logoURI = 'static/img/logo-fuse.png';
    req.viewModel.resetCode = req.query.resetCode;
    req.viewModel.templateName = 'reset';
  
    res.render(req.viewModel.templateName, req.viewModel);
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const loadLoginTemplate = (req, res, next) => {
  try {
    if (!req.gamify.enabled) {
      return res.sendStatus(404);
    }
    let templateName = 'login';
  
    if (req.gamify.loginTemplate) {
      let step = 1;
      if (!isNaN(+req.query.step)) {
        step = +req.query.step;
      }
      templateName = `${req.gamify.loginTemplate}-${step}`;
    }
  
    Object.assign(req.viewModel, {
      templateName,
      backgroundURI: 'static/img/fuse-bg.jpg',
      logoURI: 'static/img/logo-trivial-takedown.png',
      accountName: req.accountName,
    });
    res.render(req.viewModel.templateName, req.viewModel);
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const loadLeaderboardTemplate = (req, res, next) => {
  try {
    if (!req.gamify.leaderboardEnabled) {
      return res.sendStatus(404);
    }
    const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;
    let templateName = 'leaderboard';
    if (req.gamify.leaderboardTemplate) {
      templateName = req.gamify.leaderboardTemplate;
    }
  
    Object.assign(req.viewModel, {
      templateName,
      backgroundURI: 'static/img/fuse-bg.jpg',
      logoURI: 'static/img/logo-fuse.png',
      activePollCheckLink: `${pollLinkBase}${req.accountName}/activePollId`
    });
  
    res.render(req.viewModel.templateName, req.viewModel);
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const loadCTATemplate = (req, res, next) => {
  try {
    const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;

    Object.assign(req.viewModel, {
      templateName: 'CTAPlain',
      activePollCheckLink: `${pollLinkBase}${req.accountName}/activePollId`
    });
  
    getPoll.getPollByPollId(req.pollId, (err, poll) => {
      req.viewModel.pollInfo = JSON.stringify(poll);
      res.render(req.viewModel.templateName, req.viewModel);
    });
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const loadCustomTemplate = (req, res) => {
  res.render(`custom/${req.templateName}`, {
    basePath: process.env.API_ROOT
  });
};

const isAudienceQaEnabled = async (userId) => {
  try {
    const features = await FeaturesController.getUserFeatures(userId);
    const data = features.find((feature) => feature.name === 'audienceQa');
    return data && data.enabled === 'true';
  } catch (error) {
    return false;
  }
};

const loadAudienceTemplate = (req, res, next) => {
  try {
    const templateName = 'audience';
    Object.assign(req.viewModel, {
      templateName,
      accountName: req.accountName,
      basePath: process.env.API_ROOT,
      activePollURL: '',
      qaApi: `${process.env.AWS_API_GW_CTRL_API_URL}/api/public/qa/`,
      userFeatureApi: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/${req.accountName}/features/`,
      qaCountApi: `${process.env.AWS_API_GW_CTRL_API_URL}/api/users/${req.accountName}/qa/count`,
      webSocketURL: `${process.env.WSS_URL}`,
      voterQaCountApi: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/${req.accountName}/voter/`,
    });
  
    userLib.getUserByAccountName(req.accountName, async (error, user) => {
      if (error || !user) {
        return res.status(404).end();
      }
      const audienceQaEnabled = await isAudienceQaEnabled(user.id);
      Object.assign(req.viewModel, { user, audienceQaEnabled });
      await track({
        event_type: 'audience Q&A Page Load',
        event_properties: {
          accountName: req.accountName
        }
      });
      res.render(req.viewModel.templateName, req.viewModel);
    });
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const getTemplateInfo = async ({ accountName, playState, viewModel: model, pollId }) => {
  try {
    if (playState === 'dynamic') {
      const {
        lastActiveTemplate,
        lastWebPollId
      } = await userInfoDDBLib.getByAccountName(accountName);
      return {
        templateName: lastActiveTemplate || model.templateName,
        pollId: lastWebPollId
      };
    } else {
      const { templateName } = await webPollLib.getByPollId(+pollId);
      return {
        templateName: templateName || model.templateName,
        pollId: +pollId
      };
    }
  } catch (e) {
    return model.templateName;
  }
};

const loadPlayTemplate = async (req, res, next) => {
  try {
    const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;

    Object.assign(req.viewModel, {
      templateName: 'general',
      activePollLink: pollLinkBase,
      voteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`,
      feedbackLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/logWebFeedback`,
      pollSettingsLink: (req.playState === 'dynamic')
        ? `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/${req.accountName}/poll/active/settings?viewType=${req.playState}`
        : `${process.env.AWS_API_GW_CTRL_API_URL}/api/poll/${req.pollId}/settings?viewType=${req.playState}`,
      templateNameLink: (req.playState === 'dynamic')
        ? `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/${req.accountName}/poll/templateName`
        : `${process.env.AWS_API_GW_CTRL_API_URL}/api/poll/${req.pollId}/templateName`,
      audienceQaEnabled: false,
      audienceQaLink: false,
      previewData: JSON.stringify({}),
    });
  
    const {
      templateName,
      pollId: lastWebPollId
    } = await getTemplateInfo(req);
    if (templateName) {
      req.viewModel.templateName = templateName;
    }
    req.viewModel.lastWebPollId = lastWebPollId;
  
    switch (req.playState) {
      case 'static':
      case 'nextPoll':
        req.viewModel.activePollLink += req.pollId;
        if (req.playState !== 'static') {
          req.viewModel.activePollCheckLink = `${pollLinkBase}${req.accountName}/activePollId`;
        }
        await track({
          event_type: 'Static/NextPoll play template Load',
          event_properties: {
            accountName: req.accountName,
            pollId: req.pollId
          }
        });
        res.render(req.viewModel.templateName, req.viewModel);
        break;
      case 'dynamic':
        req.viewModel.activePollLink += `${req.accountName}/active`;
        await track({
          event_type: 'Dynamic play template Load',
          event_properties: {
            accountName: req.accountName
          }
        });
        res.render(req.viewModel.templateName, req.viewModel);
        break;
      default:
        res.sendStatus(404);
        break;
    }
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

const getTemplatePreviewView = (req, res, next) => {
  try {
    if (!req.query.templateInfo) {
      return next(new BallotError({
        id: 'GET_TEMPLATE_PREVIEW',
        message: 'Poll info is missing'
      }));
    }
  
    req.templateInfo = JSON.parse(req.query.templateInfo);
  
    const previewData = req.templateInfo.pollInfo;
    previewData.question = previewData.question.replace(/\'/g, '’');
    previewData.poll_questions[0].question = previewData.poll_questions[0].question.replace(/\'/g, '’');
    previewData.poll_questions[0].poll_options.map((option) => {
      option.optionText = option.optionText.replace(/\'/g, '’');
    });
  
    Object.assign(req.viewModel, {
      previewData: JSON.stringify(previewData),
      demoMode: true,
      pollSettingsLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/${req.templateInfo.pollInfo.poll_setting.accountName}/poll/active/settings?viewType=${req.playState}`,
      accountName: req.templateInfo.pollInfo.poll_setting.accountName,
      templateName: req.templateInfo.pollInfo.poll_setting.selectedTemplate,
      audienceQaEnabled: false,
      audienceQaLink: false,
    });
  
    res.render(req.viewModel.templateName, req.viewModel);
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

export const renderStayTunedTemplate = (req, res, next) => {
  try {
    const validStayTunedValues = ['orange', 'party', 'spectrum', 'custom'];

    const { stayTunedTemplate } = req.params;
    const { background } = req.query;
  
    if (!validStayTunedValues.includes(stayTunedTemplate)) {
      return res.sendStatus(400);
    }
  
    res.render(`stay-tuned/${stayTunedTemplate}`, {
      basePath: process.env.API_ROOT,
      backgroundUrl: background || null
    });
  } catch (err) {
    next(new BallotError({
      message: err
    }));
  }
};

export const renderChat = (req, res) => {
  res.render('chat');
};