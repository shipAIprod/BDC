import getPoll from '../../controllers/poll/getPoll';

/**
  * Supported Routes:
  * /:pollId
  * /:accountName
  * /:accountName/:pollId
  * /:accountName/login
  * /:accountName/leaderboard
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
        // Next link /play/:accountName/:pollId
        req.pollId = Number(req.params.secondParam);
        req.playState = 'nextPoll';
      } else if(req.params.secondParam.toLowerCase().trim() === 'login') {
        req.playState = 'login';
      } else if(req.params.secondParam.toLowerCase().trim() === 'leaderboard') {
        req.playState = 'leaderboard';
      } else {
        return res.status(404).end();
      }
    }
  }
  next();
}

export function loadPlayView(req, res, next) {
  req.viewModel = {
    templateName: '',
    basePath: process.env.API_ROOT,
    viewType: req.playState,
    embedClass: typeof req.query.e !== 'undefined' ? 'embed' : ''
  };
  switch(req.playState) {
    case 'preview':
      return getTemplatePreviewView(req, res);
    case 'login':
      return loadLoginTemplate(req, res);
    case 'leaderboard':
      return loadLeaderboardTemplate(req, res);
    case 'static':
    case 'nextPoll':
    case 'dynamic':
      return loadPlayTemplate(req, res);
  }
}

function loadLoginTemplate(req, res) {
  Object.assign(req.viewModel, {
    templateName: 'login',
    backgroundURI: 'static/img/fuse-bg.jpg',
    logoURI: 'static/img/logo-fuse.png',
    authSigninLink: `${process.env.AUTH_API_URL}/${process.env.AWS_SERVERLESS_STAGE}/authentication/signin/facebook`,
    refreshTokenLink: `${process.env.AUTH_API_URL}/${process.env.AWS_SERVERLESS_STAGE}/authentication/refresh/`,
    voterInfoLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/`,
  });

  res.render(req.viewModel.templateName, req.viewModel);
}

function loadLeaderboardTemplate(req, res) {
  Object.assign(req.viewModel, {
    templateName: 'leaderboard',
    backgroundURI: 'static/img/fuse-bg.jpg',
    logoURI: 'static/img/logo-fuse.png',
    rankingsLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/leaderboard/${req.accountName}`,
    staticContentLink: process.env.STATIC_BASE_PATH,
    assetsLink: process.env.UPLOADS_BASE_PATH,
    pollInfo: JSON.stringify(null),
    activePollLink: '',
    voterInfoLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/`,
    userVoteLink: '',
    voteLink: '',
  });

  res.render(req.viewModel.templateName, req.viewModel);
}

function getPollViewModel(poll, templateDescriptor) {
  if (poll.poll_setting.WEBVotingEnabled &&
      poll.poll_setting.WEBTemplateName) {
    if(['nextPoll', 'static'].indexOf(templateDescriptor.viewType) !== -1) {
      // Hack
      poll.isActive = true;
    }
    delete poll.poll_setting.correctOptionId;
    templateDescriptor.templateName = poll.poll_setting.WEBTemplateName;
    templateDescriptor.pollInfo = JSON.stringify(poll);
  }
}

function loadPlayTemplate(req, res) {
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;

  Object.assign(req.viewModel, {
    templateName: 'general',
    pollInfo: JSON.stringify(null),
    activePollLink: pollLinkBase,
    voteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`,
    userVoteLink: `${process.env.AWS_API_GW_CTRL_API_URL}/user/votes`,
    staticContentLink: process.env.STATIC_BASE_PATH,
    assetsLink: process.env.UPLOADS_BASE_PATH,
    rankingsLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/leaderboard/${req.accountName}`,
    votingEnabled: true,
    resultsEnabled: true,
    captchaEnabled: false,
    preloaderEnabled: true,
    accountName: req.accountName
  });

  switch(req.playState) {
    case 'static':
    case 'nextPoll':
      req.viewModel.activePollLink += `${req.pollId}`;
      getPoll.getPollByPollId(req.pollId, (err, poll) => {
        !err && getPollViewModel(poll, req.viewModel);
        res.render(req.viewModel.templateName, req.viewModel);
      });
    break;
    case 'dynamic':
      req.viewModel.activePollLink += `${req.accountName}/active`;
      getPoll.getActivePollByAccount(req.accountName, (err, poll) => {
        !err && getPollViewModel(poll, req.viewModel);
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
    activePollLink: '',
    userVoteLink: '',
    voteLink: '',
    rankingsLink: '',
    staticContentLink: process.env.STATIC_BASE_PATH,
    assetsLink: process.env.UPLOADS_BASE_PATH,
    votingEnabled: true,
    resultsEnabled: true,
    captchaEnabled: false,
    preloaderEnabled: true,
    accountName: ''
  });
  req.viewModel.templateName = req.templateInfo.pollInfo.WEB.selectedTemplate;

  res.render(req.viewModel.templateName, req.viewModel);
}
