import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import activePoll from '../poll/active';
import getPoll from '../../controllers/poll/getPoll';
import getVotePercentages from '../poll/votePercentages';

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
    if(typeof req.params.secondParam === 'undefined') {
      // Dynamic link (active poll) /play/:accountName
      req.accountName = req.params.firstParam;
      req.playState = 'dynamic';
    } else {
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

function loadLoginTemplate(req, res) {
  req.viewModel.templateName = 'login';
  req.viewModel.backgroundURI = 'static/img/fuse-bg.jpg';
  req.viewModel.logoURI = 'static/img/logo-fuse.png';
  req.viewModel.authSigninLink = `${process.env.AUTH_API_URL}/${process.env.AWS_SERVERLESS_STAGE}/authentication/signin/facebook`;
  req.viewModel.refreshTokenLink = `${process.env.AUTH_API_URL}/${process.env.AWS_SERVERLESS_STAGE}/authentication/refresh/`;
  res.render(req.viewModel.templateName, req.viewModel);
}

function loadLeaderboardTemplate(req, res) {
  req.viewModel.templateName = 'leaderboard';
  req.viewModel.backgroundURI = 'static/img/fuse-bg.jpg';
  req.viewModel.logoURI = 'static/img/logo-fuse.png';
  res.render(req.viewModel.templateName, req.viewModel);
}

function getPollViewModel(poll, templateDescriptor) {
  if (poll.poll_setting.WEBVotingEnabled &&
      poll.poll_setting.WEBTemplateName) {
    if(['nextPoll', 'static'].indexOf(templateDescriptor.viewType) !== -1) {
      // Hack
      poll.isActive = true;
    }
    templateDescriptor.templateName = poll.poll_setting.WEBTemplateName;
    templateDescriptor.pollInfo = JSON.stringify(poll);
  }
}

function loadPlayTemplate(req, res) {
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/`;

  req.viewModel.templateName = 'general';
  req.viewModel.pollInfo = JSON.stringify(null);
  req.viewModel.activePollLink = '';
  req.viewModel.voteLink = `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveWebVote`;
  req.viewModel.userVoteLink = `${process.env.AWS_API_GW_CTRL_API_URL}/user/votes`;
  switch(req.playState) {
    case 'static':
    case 'nextPoll':
      req.viewModel.activePollLink = `${pollLinkBase}${req.pollId}`;
      getPoll.getPollByPollId(req.pollId, (err, poll) => {
        !err && getPollViewModel(poll, req.viewModel);
        res.render(req.viewModel.templateName, req.viewModel);
      });
    break;
    case 'dynamic':
      req.viewModel.activePollLink = `${pollLinkBase}${req.accountName}/active`;
      getPoll.getActivePollByAccount(req.accountName, (err, poll) => {
        !err && getPollViewModel(poll, req.viewModel);
        res.render(req.viewModel.templateName, req.viewModel);
      });
    break;
  }
}

export function loadPlayView(req, res, next) {
  req.viewModel = {
    templateName: '',
    basePath: process.env.API_ROOT,
    viewType: req.playState,
    embedClass: typeof req.query.e !== 'undefined' ? 'embed' : ''
  };
  switch(req.playState) {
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

export function getTemplatePreviewView(req, res, next) {
  if (!req.query.templateInfo) {
    return res.status(400).json({error: 'Poll info is missing'});
  }
  req.templateInfo = JSON.parse(req.query.templateInfo);

  const templateDescriptor = {
          pollInfo: JSON.stringify(req.templateInfo.pollInfo),
          basePath: process.env.API_ROOT,
          activePollLink: '',
          voteLink: '',
          embedClass: typeof req.query.e !== 'undefined' ? 'embed' : ''
        },
        templateName = req.templateInfo.pollInfo.WEB.selectedTemplate;
  res.render(templateName, templateDescriptor);
}
