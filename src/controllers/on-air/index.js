import * as userController from '../../api/users/users.controller';
import getPoll from '../poll/getPoll';
import model from '../model/template';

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
        viewModel = model.get();
  Object.assign(viewModel, {
    templateName: req.templateName,
    viewType: req.playState,
    activePollLink: pollLinkBase + req.pollId
  });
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

