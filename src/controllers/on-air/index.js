import * as userController from '../../api/users/users.controller';
import getPoll from '../poll/getPoll';

export function checkInputParams(req, res, next) {
  if (typeof req.query.templateName !== 'string' ||
     isNaN(Number(req.query.pollId))) {
    return res.status(404).end();
  }
  userController.isUserTemplate(req.user.id, req.query.templateName, (response) => {
    if (!response.access) {
      return res.status(404).end();
    }
    req.templateName = req.query.templateName;
    req.pollId = req.query.pollId;
    next();
  });
}

export function loadOnAirTemplate(req, res, next) {
  const pollLinkBase = `${process.env.CDN_ORIGIN}${process.env.API_ROOT}api/v1/poll/details/`,
    viewModel = {
      templateName: req.templateName,
      basePath: process.env.API_ROOT,
      pollInfo: JSON.stringify(null),
      staticContentLink: process.env.STATIC_BASE_PATH,
      assetsLink: process.env.UPLOADS_BASE_PATH,
      activePollLink: pollLinkBase + req.pollId,
      rankingsLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/leaderboard/`,
      voterInfoLink: `${process.env.AWS_API_GW_CTRL_API_URL}/api/user/`,
      userVoteLink: '',
      voteLink: '',
      accountName: '',
      viewType: req.playState,
      activePollCheckLink: '',
      captchaEnabled: false,
      dynamicLink: ''
    };
  userController.userInfo(req.user.id, (err, {accountName}) => {
    if (err || !accountName) {
      return res.status(404).end();
    }
    viewModel.accountName = accountName;
    viewModel.rankingsLink += accountName;
    getPoll.getPollByPollIdAndUserId(req.pollId, req.user.id, (poll) => {
      viewModel.pollInfo = JSON.stringify(poll);
      res.render(req.templateName, viewModel);
    }, (err) => {
      res.status(404).end();
    });
  });
}

