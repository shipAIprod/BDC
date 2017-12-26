// import getUserByPollId from '../users/users.controller';
import * as UserController from '../users/users.controller';
import * as UserHelper from '../../helpers/user';
import getPoll from '../../controllers/poll/getPoll';
import * as getFeedback from '../../controllers/feedback/get';

function getPageByPollAccountName(accountName, res) {
  getPoll.getActivePollByAccount(accountName, (err, poll) => {
    if (err || !poll || poll.type !== 'qa') {
      return res.status(404).end();
    }

    UserController.getUserByAccountName(accountName, (error, user) => {
      if (error) {
        return res.status(404).end();
      }
      res.render('questionAndAnswer', {
        pollInfo: JSON.stringify(poll),
        user: JSON.stringify(UserHelper.normalizeUserData(user)),
        basePath: process.env.API_ROOT
      });
    });
  });
}


export function getQAPage(req, res, next) {
  if (!req.params.accountName) {
    return res.status(404).end();
  }
  return getPageByPollAccountName(req.params.accountName, res);
}

function getList(req, res, selected) {
  const stateExpression = selected ? { selected } : {};
  if (!req.params.userId && !isNaN(+req.params.userId)) {
    return res.status(400).end();
  }

  getFeedback.list(+req.params.userId, (err, data) => {
    if (err) {
      return res.status(400).json('error when getting list of feedback');
    }
    res.json(data);
  }, stateExpression, req.query.refDateTime, req.query.order, req.query.sortField);
}

export function getAllQA(req, res) {
  getList(req, res);
}

export function getStarredQA(req, res) {
  getList(req, res, 'starred');
}
