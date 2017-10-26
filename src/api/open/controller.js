import getUser from '../../controllers/user/get';
import getAnalyticsForPoll from '../../controllers/poll/DDB/getAnalyticsForPoll';
import getPoll from '../../controllers/poll/getPoll';
import js2xmlparser from 'js2xmlparser';
import votePercentages from '../poll/votePercentages';
import getList from '../../controllers/poll/getList';

const noActivePollResponse = js2xmlparser.parse('poll', { isActive: 0 });

function authoriseWithToken (req, res, next) {
  if (req.query.output === 'xml') {
    res.set('Content-Type', 'text/xml');
  }
  if (!req.query.token) {
    return res.send(errorResponseHandler(320, 'Token is required!', req.query.output));
  }

  getUser.usingToken(req.query.token, (user) => {
    req.userFromCustAPI = user;
    next();
  }, (err) => {
    return res.send(errorResponseHandler(400, 'Not authorized to access this poll!', req.query.output));
  });
}

function getPollDetails (req, res, next) {
  if(req.query.pollId) {
    getPoll.getPollByPollIdAndUserId(req.query.pollId, req.userFromCustAPI.id, (poll) => {
      req.poll = poll;
      next();
    }, (err) => {
      console.log('error when getting poll by id', err);
      res.send(noActivePollResponse);
    });
  } else {
    getPoll.getActive(req.userFromCustAPI.id, (poll) => {
      if(poll) {
        req.poll = poll;
        next();
      } else {
        res.send(noActivePollResponse);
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
  if ( !req.poll.poll_questions || !req.poll.poll_questions[0]
    || !req.poll.poll_questions[0].poll_options ) {
    return res.send(noActivePollResponse);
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
    phone: req.userFromCustAPI.phoneNumber,
    formattedPhone: req.userFromCustAPI.phoneNumber,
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

function getPollList(req, res, next) {
  console.log(req.userFromCustAPI.id);
  getList(req.userFromCustAPI.id, req.query.page, req.query.limit, (polls) => {
    req.polls = polls;
    // res.send(polls);
    next();
  }, () => {
    res.send(errorResponseHandler(500, 'Error when getting poll list ', req.query.output));

    // res.status(500).end();
  });
}

function responseHandlerForPollList (req, res) {
  if ( !req.polls || !req.polls.length ) {
    return res.send(noActivePollResponse);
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

export default {
  authoriseWithToken,
  getPollDetails,
  getPollAnalytics,
  responseHandlerForPoll,
  responseHandlerForPollList,
  getPollList
}
