import * as UserHelper from '../../helpers/user';
import getPoll from '../../controllers/poll/getPoll';
import * as getFeedback from '../../controllers/feedback/get';
import * as userLib from '../../lib/users';
import { isModerationEnabled } from '../../controllers/qa';

function getPageByAccountName(accountName, res) {
  getPoll.getActivePollByAccount(accountName, (err, poll) => {
    if (err || !poll || poll.type !== 'qa') {
      return res.status(404).end();
    }

    userLib.getUserByAccountName(accountName, (error, user) => {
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

export const getUserByAccountName = (req, res, next) => {
  try {
    const {
      accountName
    } = req.params;
    userLib.getUserByAccountName(accountName, (error, user) => {
      if (error) {
        error.status = 400;
        return next(error);
      }
      req.user = user;
      next();
    });
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export function getQAPage(req, res, next) {
  if (!req.params.accountName) {
    return res.status(404).end();
  }
  return getPageByAccountName(req.params.accountName, res);
}

const setAuthor = (data) => {
  data.forEach((item) => {
    item.authorName = item.isAnonymous ? 'Anonymous' : item.authorName;
    item.author = item.isAnonymous && item.accountIdType === 'phoneNumber' ? 'Anonymous' : item.author;
  });
  return data
};

/**
 * @todo remove this after moving audience Q&A api to lambda
 */
const getListByUserId = async(req, res, next, selected) => {
  try {
    const stateExpression = selected ? { selected } : {};
    const {
      params: {
        userId
      },
      query: {
        pollId,
        refDateTime,
        order,
        type,
        sortBy,
        checkModeration,
        limit
      }
    } = req;
    if (!userId || isNaN(+userId)) {
      throw new Error('userId is not defined');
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

    if (checkModeration === 'true') {
      const moderationEnabled = await isModerationEnabled(+userId);
      if (moderationEnabled) {
        stateExpression.selected = 'starred';
      }
    }
    getFeedback.list({
      userId: +userId,
      properties: stateExpression,
      refDateTime: refDateTime,
      order: order,
      limit
    }, (err, data) => {
      if (err) {
        error.status = 400;
        return next(error);
      }
      res.json(setAuthor(data));
    });
  } catch (error) {
    error.status = 400;
    next(error);
  }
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
        checkModeration,
        limit
      }
    } = req;
    if (!accountName) {
      throw new Error('accountName is not defined');
    }

    if (pollId && !isNaN(+pollId)) {
      stateExpression['pollId'] = +req.query.pollId;
    }

    if (type) {
      stateExpression['type'] = type;
    }

    if (sortBy) {
      stateExpression['sortBy'] = sortBy;
    }

    userLib.getUserByAccountName(accountName, async (error, user) => {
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
        order: order,
        limit
      }, (err, data) => {
        if (err) {
          error.status = 400;
          return next(error);
        }
        res.json(setAuthor(data));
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

export function getAllQAByUserId(req, res, next) {
  return getListByUserId(req, res, next);
}