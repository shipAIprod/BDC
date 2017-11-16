import getUser from '../../controllers/user/get';
import getAnalyticsForPoll from '../../controllers/poll/DDB/getAnalyticsForPoll';
import getPoll from '../../controllers/poll/getPoll';
import js2xmlparser from 'js2xmlparser';
import votePercentages from '../poll/votePercentages';
import * as list from '../../controllers/poll/getList';
import * as getFeedbackController from '../../controllers/feedback/get';

function authoriseWithToken (req, res, next) {
  if (req.query.output === 'xml') {
    res.set('Content-Type', 'text/xml');
  }
  if (!req.query.token) {
    return res.send(errorResponseHandler(320, 'Token is required!', req.query.output));
  }

  getUser.usingToken(req.query.token, (user) => {
    req.userFromCustomerAPI = user;
    next();
  }, (err) => {
    console.log('error when authenticating the user', err);
    return res.send(errorResponseHandler(400, 'Not authorized to access this poll!', req.query.output));
  });
}

function getPollDetails (req, res, next) {
  if(req.query.pollId) {
    getPoll.getPollByPollIdAndUserId(req.query.pollId, req.userFromCustomerAPI.id, (poll) => {
      req.poll = poll;
      next();
    }, (err) => {
      console.log('error when getting poll by id', err);
      res.send(noActivePollResponse(req.query.output));
    });
  } else {
    getPoll.getActive(req.userFromCustomerAPI.id, (poll) => {
      if(poll) {
        req.poll = poll;
        next();
      } else {
        res.send(noActivePollResponse(req.query.output));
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

function responseHandlerForPoll (req, res) {
  if (!req.poll.poll_questions || !req.poll.poll_questions[0]
    || !req.poll.poll_questions[0].poll_options) {
    return res.send(noActivePollResponse(req.query.output));
  }

  let totalVotes = 0;
  const collectedAnswers = votePercentages.collectAnswers(req.poll.analytics);
  const percentages = votePercentages.getPercentList(collectedAnswers);

  const options = req.poll.poll_questions[0].poll_options;
  let analyticsItem;

  const returnValue = {
    pollID: req.poll.id,
    isActive: req.poll.isActive ? 1 : 0,
    creationDate: req.poll.createdAt,
    latestChange: req.poll.updatedAt,
    phone: req.userFromCustomerAPI.phoneNumber,
    formattedPhone: req.userFromCustomerAPI.phoneNumber,
    totalVotes: 0,
    question: req.poll.poll_questions[0].question,
    choices: {choice: []}
  };

  if(options.length) {
    options.forEach((elm) => {
      analyticsItem = req.poll.analytics['id' + elm.id];
      returnValue.choices.choice.push({
        label: elm.id,
        value: elm.optionText,
        response: percentages['id' + elm.id],
        responsePercent: percentages['id' + elm.id],
        responseCount: analyticsItem.Overall,
      });
      totalVotes += analyticsItem.Overall;
    });
  }

  returnValue.totalVotes = totalVotes;

  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('poll', returnValue));
  } else {
    res.send({poll: returnValue});
  }

}

function getPollList (req, res, next) {
  list.getMinimalPollList(req.userFromCustomerAPI.id, (polls) => {
    req.polls = polls;
    next();
  }, (err) => {
    res.send(errorResponseHandler(500, 'Error when getting poll list ', req.query.output));
  });
}

function getFeedback (req, res, next) {
  getFeedbackController.list(req.userFromCustomerAPI.id, (err, data) => {
    if (err) {
      return res.send(errorResponseHandler(500, 'Error when getting feedback', req.query.output));
    }
    req.feedbackList = data;
    next();
  });
}

function responseHandlerForFeedback (req, res) {
  if (!req.feedbackList || !req.feedbackList.length) {
    if (req.query.output === 'xml') {
      return res.send(js2xmlparser.parse('comments', {count: 0}));
    } else {
      return res.send({comments: {count: 0}});
    }
  }
  let feedback;
  const returnValue = {count: req.feedbackList.length, comment: []};
  for (let i = 0; i < req.polls.length; ++i) {
    feedback = req.feedbackList[i];

    returnValue.comment.push({
      source: feedback.source,
      from: feedback.author,
      text: feedback.message,
      commentID: feedback.feedbackId,
      creationDate: feedback.receivedTimeStamp
    });
  }

  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('comments', returnValue));
  } else {
    res.send({comments: returnValue});
  }
}

function responseHandlerForPollList (req, res) {
  if (!req.polls || !req.polls.length) {
    return res.send(noActivePollResponse(req.query.output));
  }
  let poll;
  const returnValue = {count: req.polls.length, poll: []};
  for (let i = 0; i < req.polls.length; ++i) {
    poll = req.polls[i];

    if (poll.poll_questions && poll.poll_questions[0]) {
      returnValue.poll.push({
        pollID: poll.id,
        creationDate: poll.createdAt,
        question: poll.poll_questions[0].question,
      });
    }
  }

  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('polls', returnValue));
  } else {
    res.send({poll: returnValue});
  }
}

function errorResponseHandler (code, message, output) {
  if (output === 'xml') {
    return js2xmlparser.parse('Response', {
      Code: code,
      Message: message
    });
  }
  return {
    Response:  {
      Code: code,
      Message: message
    }
  }
}

function noActivePollResponse (output) {
  if (output === 'xml') {
    return js2xmlparser.parse('poll', { isActive: 0 });
  }

  return {
    poll: { isActive: 0 }
  }
}

export default {
  authoriseWithToken,
  getPollDetails,
  getPollAnalytics,
  responseHandlerForPoll,
  responseHandlerForPollList,
  getPollList,
  getFeedback,
  responseHandlerForFeedback,
}
