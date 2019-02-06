import * as UserController from '../users/users.controller';
import * as UserHelper from '../../helpers/user';
import getPoll from '../../controllers/poll/getPoll';
import * as getFeedback from '../../controllers/feedback/get';

function getPageByAccountName(accountName, res) {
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
        user: JSON.stringify(UserHelper.censorUserData(user)),
        basePath: process.env.API_ROOT
      });
    });
  });
}

export function getQAPage(req, res, next) {
  if (!req.params.accountName) {
    return res.status(404).end();
  }
  return getPageByAccountName(req.params.accountName, res);
}

function getList(req, res, selected) {
  const stateExpression = selected ? { selected } : {};
  if (!req.params.accountName) {
    return res.status(400).end();
  }

  if (req.query.pollId && !isNaN(+req.query.pollId)) {
    stateExpression['pollId'] = +req.query.pollId;
  }
  UserController.getUserByAccountName(req.params.accountName, (error, user) => {
    if (error) {
      return res.status(404).end();
    }
    getFeedback.list({
      userId: +user.id,
      properties: stateExpression,
      refDateTime: req.query.refDateTime,
      order: req.query.order
    }, (err, data) => {
      if (err) {
        return res.status(400).json('error when getting list of feedback');
      }
      res.json(data);
    });
  });

}

export function getAllQA(req, res) {
  getList(req, res);
}

export function getStarredQA(req, res) {
  getList(req, res, 'starred');
}
