import getUser from '../../controllers/user/get';
import getAnalyticsForPoll from '../../controllers/poll/DDB/getAnalyticsForPoll';
import getPoll from '../../controllers/poll/getPoll';
import * as list from '../../controllers/poll/getList';
import * as getFeedbackController from '../../controllers/feedback/get';
import * as responseHandler from '../../controllers/customerAPI/responseHandler';

function authoriseWithToken (req, res, next) {
  if (req.query.output === 'xml') {
    res.set('Content-Type', 'text/xml');
  }
  if (!req.query.token) {
    return res.send(responseHandler.errorHandler(320, 'Token is required!', req.query.output));
  }

  getUser.usingToken(req.query.token, (user) => {
    req.userFromCustomerAPI = user;
    next();
  }, (err) => {
    console.log('error when authenticating the user', err);
    return res.send(responseHandler.errorHandler(400, 'Not authorized to access this poll!', req.query.output));
  });
}

function getPollDetails (req, res, next) {
  if(req.query.pollId) {
    getPoll.getPollByPollIdAndUserId(req.query.pollId, req.userFromCustomerAPI.id, (poll) => {
      req.poll = poll;
      next();
    }, (err) => {
      console.log('error when getting poll by id', err);
      res.send(responseHandler.noActivePoll(req.query.output));
    });
  } else {
    getPoll.getActive(req.userFromCustomerAPI.id, (poll) => {
      if(poll) {
        req.poll = poll;
        next();
      } else {
        res.send(responseHandler.noActivePoll(req.query.output));
      }
    });
  }
}

function getPollAnalytics (req, res, next) {
  getAnalyticsForPoll(req.poll.id, (analytics) => {
    req.poll.analytics = analytics;
    next();
  }, () => {
    return res.status(400).json({error: 'failed to get analytics data'});
  });
}

function getPollList (req, res, next) {
  list.getMinimalPollList(req.userFromCustomerAPI.id, (polls) => {
    req.polls = polls;
    next();
  }, (err) => {
    res.send(responseHandler.errorHandler(500, 'Error when getting poll list ', req.query.output));
  });
}

function getFeedback (req, res, next) {
  const stateExpression = {
    selected: (req.query.is_starred && req.query.is_starred === 'true') ? 'starred' : false,
    excluded: (req.query.is_starred && req.query.is_starred === 'false') ? 'starred': false
  };

  getFeedbackController.list(req.userFromCustomerAPI.id, (err, data) => {
    if (err) {
      console.log('error when getting feedback list ', err);
      return res.send(responseHandler.errorHandler(500, 'Error when getting feedback', req.query.output));
    }
    req.feedbackList = data;
    next();
  }, stateExpression);
}

export default {
  authoriseWithToken,
  getPollDetails,
  getPollAnalytics,
  getPollList,
  getFeedback,
  responseHandlerForPoll: responseHandler.forPoll,
  responseHandlerForPollList: responseHandler.forPollList,
  responseHandlerForFeedback: responseHandler.forFeedback,
}
