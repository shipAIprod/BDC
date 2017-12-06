import getUser from '../../controllers/user/get';
import getAnalyticsForPoll from '../../controllers/poll/DDB/getAnalyticsForPoll';
import getPoll from '../../controllers/poll/getPoll';
import * as list from '../../controllers/poll/getList';
import * as getFeedbackController from '../../controllers/feedback/get';
import * as updateFeedback from '../../controllers/feedback/update';
import * as responseHandler from '../../controllers/customerAPI/responseHandler';
import stopPollController from '../../controllers/poll/stop';

function authoriseWithToken (req, res, next) {
  if (req.query.output === 'xml') {
    res.set('Content-Type', 'text/xml');
  }
  if (!req.query.token) {
    return res.send(responseHandler.errorHandler(320, 'Token is required!', req.query.output));
  }
  if (!req.query.email) {
    //return res.send(responseHandler.errorHandler(321, 'E_mail is required!', req.query.output)); @TODO not supported for some APIs: should be changed later
  }

  getUser.usingToken(req.query.token, (user) => {
     if (user.email !== req.query.email) {
       //return res.send(responseHandler.errorHandler(325, 'No user matched!', req.query.output)); @TODO not supported for some APIs: should be changed later
     }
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
    selected: (req.query.is_starred && req.query.is_starred === 'true' || req.query.is_starred === '1') ? 'starred' : false,
    excluded: (req.query.is_starred && req.query.is_starred === 'false' || req.query.is_starred === '0' ) ? 'starred': false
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

function stopPoll (req, res, next) {
  const pollId = req.query.pollId;
  if (!pollId) {
    return res.send(responseHandler.errorHandler(328, 'Poll ID is missing', req.query.output));
  }
  stopPollController(pollId, req.userFromCustomerAPI.id, (error) => {
    if (error) {
      return res.send(responseHandler.errorHandler(325, 'No user matched. Wrong token and/or email.', req.query.output));
    }
    next();
  });
}

function starFeedback (req, res, next) {
  const star = req.query.star && req.query.star === '0' ? false : true;
  updateFeedback.state(req.userFromCustomerAPI.id, req.query.feedbackId, star ? 'starred' : 'archived', (err, result) => {
    if (err) {
      if (err.code === 'ConditionalCheckFailedException') {
        return res.send(responseHandler.errorHandler(400, 'Not authorized to modify this comment!', req.query.output));
      }
      console.log('error when starring the feedback', err);
      return res.send(responseHandler.errorHandler(500, 'Error when starring the feedback', req.query.output));
    }
    next();
  });
}

export default {
  authoriseWithToken,
  getPollDetails,
  getPollAnalytics,
  getPollList,
  getFeedback,
  starFeedback,
  stopPoll,
  responseHandlerForPoll: responseHandler.forPoll,
  responseHandlerForPollList: responseHandler.forPollList,
  responseHandlerForFeedback: responseHandler.forFeedback,
  responseHandlerForStopPoll: responseHandler.forStopPoll,
  responseHandlerForStarFeedback: responseHandler.forStarFeedback,
}
