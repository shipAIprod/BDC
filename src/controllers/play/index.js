import getPoll from '../poll/getPoll';
import model from '../model/template';
import customTemplates from '../../config/templates/custom';
import User from '../../models/user';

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
export function checkInputParams(req, res, next) {
  if (!Number.isNaN(Number(req.params.firstParam))) {
    // Static link -> /play/:pollId
    req.pollId = Number(req.params.firstParam);
    req.playState = 'static';
  } else {
    if(req.params.firstParam === 'preview') {
      req.playState = 'preview';
    } else if(typeof req.params.secondParam === 'undefined') {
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
      } else if(req.params.secondParam.toLowerCase().trim() === 'login') {
        req.playState = 'login';
      } else if(req.params.secondParam.toLowerCase().trim() === 'leaderboard') {
        req.playState = 'leaderboard';
      } else if (req.params.secondParam.toLowerCase().trim() === 'forgot-password') {
        req.playState = 'forgot-password';
      } else if (req.params.secondParam.toLowerCase().trim() === 'reset-password') {
        req.playState = 'reset-password';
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
}

export function loadPlayView(req, res, next) {
  req.viewModel = model.get();
  Object.assign(req.viewModel, {
    viewType: req.playState,
    embedClass: typeof req.query.e !== 'undefined' ? 'embed embedmode' : '',
    accountName: req.accountName,
    dynamicLink: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${req.accountName}`,
    gamify: req.gamify
  });

  if(req.gamify.enabled) {
    req.viewModel.gamificationLinks = getGamificationLinks(req.accountName);
  }

  switch(req.playState) {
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
}

export function getUserVoteLink(req, res) {
  var userVoteLink = `${process.env.AWS_API_GW_CTRL_API_URL}/user/`;
  switch(req.params.authMethod) {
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
}

export const routeByEventCode = async (req, res) => {
  try {
    const { eventCode } = req.params;
    const { accountName } = await User.findOne({
      attributes: ['accountName'],
      where: {
        eventCode
      },
      raw: true
    });
    if(!accountName) {
      res.status(400).end();
    } else {
      res.redirect(`${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}`);
    }
  } catch (e) {
    console.log('Failed routeByEventCode', e);
    res.status(500).end();
  }
};

function loadForgotPasswordTemplate (req, res) {
  if(!req.gamify.enabled) {
    return res.status(404).end();
  }
  req.viewModel.backgroundURI = 'static/img/fuse-bg.jpg';
  req.viewModel.logoURI = 'static/img/logo-fuse.png';
  req.viewModel.templateName = 'forgot';

  res.render(req.viewModel.templateName, req.viewModel);
}

function loadResetPasswordTemplate (req, res) {
  if(!req.gamify.enabled) {
    return res.status(404).end();
  }
  req.viewModel.backgroundURI = 'static/img/fuse-bg.jpg';
  req.viewModel.logoURI = 'static/img/logo-fuse.png';
  req.viewModel.resetCode = req.query.resetCode;
  req.viewModel.templateName = 'reset';

  res.render(req.viewModel.templateName, req.viewModel);
}

function loadLoginTemplate(req, res) {
  if(!req.gamify.enabled) {
    return res.status(404).end();
  }
  let templateName = 'login';

  if(req.gamify.loginTemplate) {
    let step = 1;
    if(!isNaN(+req.query.step)) {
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
}

function loadLeaderboardTemplate(req, res) {
  if(!req.gamify.leaderboardEnabled) {
    return res.status(404).end();
  }
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;
  let templateName = 'leaderboard';
  if(req.gamify.leaderboardTemplate) {
    templateName = req.gamify.leaderboardTemplate;
  }

  Object.assign(req.viewModel, {
    templateName,
    backgroundURI: 'static/img/fuse-bg.jpg',
    logoURI: 'static/img/logo-fuse.png',
    activePollCheckLink: `${pollLinkBase}${req.accountName}/activePollId`
  });

  res.render(req.viewModel.templateName, req.viewModel);
}

function loadCTATemplate(req, res) {
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;

  Object.assign(req.viewModel, {
    templateName: 'CTAPlain',
    activePollCheckLink: `${pollLinkBase}${req.accountName}/activePollId`
  });

  getPoll.getPollByPollId(req.pollId, (err, poll) => {
    req.viewModel.pollInfo = JSON.stringify(poll);
    res.render(req.viewModel.templateName, req.viewModel);
  });
}

function loadCustomTemplate(req, res) {
  res.render(`custom/${req.templateName}`, {
    basePath: process.env.API_ROOT
  });
}

function getPollViewModel(poll, templateDescriptor) {
  if (!poll.poll_setting) {
    return;
  }
  if(poll.poll_setting.WEBVotingEnabled &&
     ['nextPoll', 'static'].indexOf(templateDescriptor.viewType) !== -1) {
    // Hack
    poll.isActive = true;
  }
  if(!poll.poll_setting.WEBShowCorrectOption) {
    poll.poll_setting.WEBCorrectOptionId = null;
    poll.poll_setting.WEBCorrectAnswerText = null;
  }
  if(templateDescriptor.viewType === 'dynamic' &&
     poll.poll_setting.WEBOnPollClosing === 'hide' &&
     !poll.isActive) {
    templateDescriptor.templateName = 'awaitNewActivePoll';
  } else {
    templateDescriptor.templateName = poll.poll_setting.WEBTemplateName || 'general';
  }
  templateDescriptor.initPollId = poll && poll.id;
  templateDescriptor.pollInfo = JSON.stringify(poll);
}

function loadPlayTemplate(req, res) {
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;

  Object.assign(req.viewModel, {
    templateName: 'general',
    activePollLink: pollLinkBase,
    voteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`,
    feedbackLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/logWebFeedback`,
  });

  switch(req.playState) {
    case 'static':
    case 'nextPoll':
      req.viewModel.activePollLink += req.pollId;
      if(req.playState !== 'static') {
        req.viewModel.activePollCheckLink = `${pollLinkBase}${req.accountName}/activePollId`;
      }
      getPoll.getPollByPollId(req.pollId, (err, poll) => {
        !err && poll && getPollViewModel(poll, req.viewModel);
        res.render(req.viewModel.templateName, req.viewModel);
      });
    break;
    case 'dynamic':
      req.viewModel.activePollLink += `${req.accountName}/active`;
      getPoll.getActivePollByAccount(req.accountName, (err, poll) => {
        !err && poll && getPollViewModel(poll, req.viewModel);
        res.render(req.viewModel.templateName, req.viewModel);
      });
    break;
  }
}

function getTemplatePreviewView(req, res) {
  if (!req.query.templateInfo) {
    return res.status(400).json({error: 'Poll info is missing'});
  }

  req.templateInfo = JSON.parse(req.query.templateInfo);
  Object.assign(req.viewModel, {
    pollInfo: JSON.stringify(req.templateInfo.pollInfo),
    initPollId: req.templateInfo.pollInfo.id,
    demoMode: true,
    templateName: req.templateInfo.pollInfo.WEB.selectedTemplate
  });

  res.render(req.viewModel.templateName, req.viewModel);
}

function getGamificationLinks(accountName = '') {
  return {
    rankings: `${process.env.AWS_API_GW_CTRL_API_URL}/api/leaderboard/${accountName}`,
    voterInfo: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/`,
    userVote: '',
    play: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}`,
    userVoteLinkGenerator: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/user/vote/link/`,
    login: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}/login`,
    resetPassword: `${process.env.AWS_API_GW_CTRL_API_URL}/password/reset`,
    forgotPasswordTemplate: `${process.env.CDN_ORIGIN}${process.env.API_ROOT}play/${accountName}/forgot-password`,
    forgotPassword: `${process.env.AWS_API_GW_CTRL_API_URL}/password/forgot`,
    facebookSignIn: `${process.env.AUTH_API_URL}/${process.env.AWS_SERVERLESS_STAGE}/authentication/signin/facebook`,
    refreshToken: `${process.env.AUTH_API_URL}/${process.env.AWS_SERVERLESS_STAGE}/authentication/refresh/`,
    voterSignUp: `${process.env.AWS_API_GW_CTRL_API_URL}/user/signup`,
    voterSignIn: `${process.env.AWS_API_GW_CTRL_API_URL}/user/signin`,
  };
}
