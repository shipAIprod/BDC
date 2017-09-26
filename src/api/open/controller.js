import getUser from '../../controllers/user/get';
import getAnalyticsForPoll from '../../controllers/poll/DDB/getAnalyticsForPoll';
import getPoll from '../../controllers/poll/getPoll';
import js2xmlparser from 'js2xmlparser';
import votePercentages from '../poll/votePercentages';

const noActivePollResponse = js2xmlparser.parse('poll', { isActive: 0 });

function authoriseWithToken (req, res, next) {
  res.set('Content-Type', 'text/xml');
  if (!req.query.token) {
    return res.send(errorResponseHandler(320, 'Token is required!'));
  }

  getUser.usingToken(req.query.token, (user) => {
    if (!user) {
      return res.send(errorResponseHandler(400, 'Not authorized to access this poll! 1'));
    }
    req.params.user = user;
    next();
  }, (err) => {
    return res.send(errorResponseHandler(400, 'Not authorized to access this poll! 2'));
  });
}

function getPollDetails (req, res, next) {
  if(!req.params.user) {
    return res.send({message: 'not the best case'});
  }

  if(req.query.pollID) {
    getPoll.getPollById(req.query.pollID, req.params.user.id, (poll) => {
      if (poll) {
        req.poll = poll;
        next();
      } else {
        res.send(noActivePollResponse);
      }
    }, (err) => {
      console.log('error when getting poll by id', err);
      res.send(noActivePollResponse);
    });
  } else {
    getPoll.getActive(req.params.user.id, (poll) => {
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

function responseHandler (req, res) {
  if ( !req.poll || !req.poll.poll_questions || !req.poll.poll_questions[0]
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
    phone: req.params.user.phoneNumber,
    formattedPhone: req.params.user.phoneNumber,
    totalVotes: 0,
    question: req.poll.poll_questions[0].question,
    choices: {choice: []}
  };

  if(req.poll.poll_questions[0].poll_options.length) {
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

  if (req.poll ) {
    console.log(returnValue);
    res.send(js2xmlparser.parse('poll', returnValue));
  }

}

function errorResponseHandler (code, message) {
  return js2xmlparser.parse('Response', {
    Code: code,
    Message: message
  });
}

export default {
  authoriseWithToken,
  getPollDetails,
  getPollAnalytics,
  responseHandler
}
