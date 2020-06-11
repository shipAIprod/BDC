import * as UserController from '../users/users.controller';
import * as UserHelper from '../../helpers/user';
import getPoll from '../../controllers/poll/getPoll';
import * as getFeedback from '../../controllers/feedback/get';
import FeaturesController from '../../controllers/user/feature';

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

const isModerationEnabled = async (userId) => {
  let enabled = false;
  const features = await FeaturesController.getUserFeatures(userId);
  features && features.forEach((feature) => {
    if (feature.name === 'feedbackModerationEnabled') {
      enabled = feature.enabled === 'true';
    }
  });
  return enabled;
};

const getList = async(req, res, next, selected) => {
  try {
    const stateExpression = selected ? { selected } : {};
    const {
      params: {
        accountName
      },
      query: {
        pollId,
        refDateTime,
        order,
        type,
        sortBy,
        checkModeration
      }
    } = req;
    if (!accountName) {
      return res.status(400).end();
    }

    if (pollId && !isNaN(+pollId)) {
      stateExpression['pollId'] = +req.query.pollId;
    }

    if (type) {
      stateExpression['type'] = type
    }

    if (sortBy) {
      stateExpression['sortBy'] = sortBy;
    }

    UserController.getUserByAccountName(accountName, async (error, user) => {
      if (error) {
        return res.status(404).end();
      }

      if (checkModeration === 'true') {
        const moderationEnabled = await isModerationEnabled(+user.id);
        if (moderationEnabled) {
          stateExpression.selected = 'starred';
        }
      }
      getFeedback.list({
        userId: +user.id,
        properties: stateExpression,
        refDateTime: refDateTime,
        order: order
      }, (err, data) => {
        if (err) {
          return res.status(400).json('error when getting list of feedback');
        }
        res.json(data);
      });
    });
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export function getAllQA(req, res, next) {
  return getList(req, res, next);
}

export function getStarredQA(req, res, next) {
  return getList(req, res, next, 'starred');
}
