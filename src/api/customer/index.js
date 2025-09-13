import moment from 'moment';
import js2xmlparser from 'js2xmlparser';

import * as votePercentages from '../../lib/votePercentages';
import * as phoneNumberLib from '../../lib/phoneNumber';

export const forPoll = (req, res) => {
  if (
    !req.poll.poll_questions ||
    !req.poll.poll_questions[0] ||
    !req.poll.poll_questions[0].poll_options ||
    !req.poll.analytics
  ) {
    return res.send(noActivePoll(req.query.output));
  }

  let totalVotes = 0;
  const collectedAnswers = votePercentages.collectAnswers(req.poll.analytics);
  const percentages = votePercentages.getPercentList(collectedAnswers);

  const options = req.poll.poll_questions[0].poll_options;

  const returnValue = {
    pollID: req.poll.id,
    isActive: req.poll.isActive ? 1 : 0,
    creationDate: req.poll.createdAt,
    latestChange: req.poll.updatedAt,
    phone: req.userFromCustomerAPI.phoneNumber,
    formattedPhone: phoneNumberLib.format(
      req.userFromCustomerAPI.phoneNumber,
      req.userFromCustomerAPI.countryCode
    ),
    totalVotes: 0,
    question: req.poll.poll_questions[0].question,
    choices: { choice: [] }
  };

  let overallVotes;
  options.forEach((elm) => {
    overallVotes = req.poll.analytics.Overall['id' + elm.id];
    returnValue.choices.choice.push({
      label: elm.id,
      value: elm.optionText,
      response: percentages['id' + elm.id],
      responsePercent: percentages['id' + elm.id],
      responseCount: overallVotes
    });
    totalVotes += overallVotes;
  });

  returnValue.totalVotes = totalVotes;

  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('poll', returnValue));
  } else {
    res.send({ poll: returnValue });
  }
};

export const forStopPoll = (req, res) => {
  const response = {
    Code: 200,
    Message: 'Poll has been stopped successfully',
    PollID: req.query.pollId
  };
  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('Response', response));
  } else {
    res.send({ Response: response });
  }
};

export const forFeedback = (req, res) => {
  if (!req.feedbackList || !req.feedbackList.length) {
    if (req.query.output === 'xml') {
      return res.send(js2xmlparser.parse('comments', { count: 0 }));
    } else {
      return res.send({ comments: { count: 0 } });
    }
  }
  let feedback;
  const returnValue = { count: '' + req.feedbackList.length, comment: [] };
  for (let i = 0; i < req.feedbackList.length; ++i) {
    feedback = req.feedbackList[i];

    returnValue.comment.push({
      source: feedback.source,
      from: feedback.author,
      text: feedback.message,
      commentID: feedback.feedbackId,
      creationDate: moment(feedback.receivedTimeStamp).format(
        'YYYY-MM-DD HH:mm:ss'
      )
    });
  }

  // Add poll voters information if available
  if (req.pollVotersList && req.pollVotersList.length > 0) {
    let voter;
    const votersValue = { count: '' + req.pollVotersList.length, voter: [] };
    for (let i = 0; i < req.pollVotersList.length; ++i) {
      voter = req.pollVotersList[i];

      votersValue.voter.push({
        voteId: voter.voteId,
        voterId: voter.voterId,
        pollId: voter.pollId,
        optionId: voter.optionId,
        optionText: voter.optionText,
        source: voter.source,
        isAnonymous: voter.isAnonymous,
        voteDate: moment(voter.dateTime).format('YYYY-MM-DD HH:mm:ss')
      });
    }
    returnValue.voters = votersValue;
  }

  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('comments', returnValue));
  } else {
    res.send(returnValue);
  }
};

export const forPollList = (req, res) => {
  let poll;
  const returnValue = {
    count: ((req || {}).polls || {}).length || 0,
    poll: []
  };
  for (let i = 0; i < req.polls.length; ++i) {
    poll = req.polls[i];
    if (poll.poll_questions && poll.poll_questions[0]) {
      returnValue.poll.push({
        pollID: poll.id,
        isActive: !!poll.isActive,
        creationDate: poll.createdAt,
        question: poll.poll_questions[0].question
      });
    }
  }
  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('polls', returnValue));
  } else {
    res.send(returnValue);
  }
};

export const errorHandler = (code, message, output) => {
  if (output === 'xml') {
    return js2xmlparser.parse('Response', {
      Code: code,
      Message: message
    });
  }
  return {
    Response: {
      Code: code,
      Message: message
    }
  };
};

export const forCreatePoll = (res, pollId, output) => {
  const returnValue = {
    code: 200,
    Message: 'Poll has been created successfully',
    PollID: pollId
  };
  if (output === 'xml') {
    res.send(js2xmlparser.parse('Response', returnValue));
  } else {
    res.send({ poll: returnValue });
  }
};

export const noActivePoll = (output) => {
  const pollInfo = {
    isActive: 0
  };
  if (output === 'xml') {
    return js2xmlparser.parse('poll', pollInfo);
  }

  return {
    poll: pollInfo
  };
};

export const forStarFeedback = (req, res) => {
  const star = req.query.star && req.query.star === '0' ? false : true;
  const returnValue = {
    code: 200,
    Message: star
      ? 'Comment successfully starred'
      : 'Comment successfully un-starred'
  };
  if (req.query.output === 'xml') {
    res.send(js2xmlparser.parse('Response', returnValue));
  } else {
    res.send({ poll: returnValue });
  }
};
