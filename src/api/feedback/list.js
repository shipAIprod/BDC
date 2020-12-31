import { Parser as json2csvParser } from 'json2csv';
import moment from 'moment-timezone';

import connection from '../../modules/DDBConnection';
import User from '../../models/user';
import * as getFeedback from '../../controllers/feedback/get';
import pollInfo from '../../controllers/poll/getPoll';
import { isModerationEnabled } from '../../controllers/qa';
import * as featureLib from '../../lib/features';
import track from '../../lib/providers/tracking';

const getCountQueryParams = ({ userId, pollId, type, checkProfanity, hasVote, moderationEnabled, LastEvaluatedKey }) => {
  const params = {
    TableName: 'feedback',
    IndexName: 'userId-receivedTimeStamp-index',
    Select: 'COUNT',
    KeyConditionExpression: 'userId = :userId',
    ExpressionAttributeValues: {
      ':userId': +userId,
    }
  };
  if (LastEvaluatedKey) {
    params.ExclusiveStartKey = LastEvaluatedKey;
  }

  if (pollId && !isNaN(+pollId)) {
    params.FilterExpression = '#pollId = :pollId';
    params.ExpressionAttributeNames = {'#pollId': 'pollId'};
    params.ExpressionAttributeValues[':pollId'] = +pollId;
  }

  if (type) {
    if (params.FilterExpression) {
      params.FilterExpression += ' AND #type = :type';
    } else {
      params.FilterExpression = '#type = :type';
    }
    if (params.ExpressionAttributeNames) {
      params.ExpressionAttributeNames['#type'] = 'type';
    } else {
      params.ExpressionAttributeNames = { '#type': 'type' };
    }
    params.ExpressionAttributeValues[':type'] = type;
  }

  if (moderationEnabled) {
    if (params.FilterExpression) {
      params.FilterExpression += ' AND #state = :st';
    } else {
      params.FilterExpression = '#state = :st';
    }
    if (params.ExpressionAttributeNames) {
      params.ExpressionAttributeNames['#state'] = 'state';
    } else {
      params.ExpressionAttributeNames = { '#state': 'state' };
    }
    params.ExpressionAttributeValues[':st'] = 'starred';
  } else if (checkProfanity) {
    if (params.FilterExpression) {
      params.FilterExpression += ' AND #state <> :st';
    } else {
      params.FilterExpression = '#state <> :st';
    }
    if (params.ExpressionAttributeNames) {
      params.ExpressionAttributeNames['#state'] = 'state';
    } else {
      params.ExpressionAttributeNames = { '#state': 'state' };
    }
    params.ExpressionAttributeValues[':st'] = 'profane';
  }

  if (hasVote) {
    if (params.FilterExpression) {
      params.FilterExpression += ' AND #voteCount > :voteCount';
    } else {
      params.FilterExpression = '#voteCount > voteCount';
    }
    if (params.ExpressionAttributeNames) {
      params.ExpressionAttributeNames['#voteCount'] = 'voteCount';
    } else {
      params.ExpressionAttributeNames = { '#voteCount': 'voteCount' };
    }
    params.ExpressionAttributeValues[':voteCount'] = 0;
  }
  return params;
};

const getFeedbackCount = ({ userId, pollId, type, checkProfanity, hasVote, moderationEnabled, continueKey }, cb) => {
  const params = getCountQueryParams({
    userId,
    pollId,
    type,
    checkProfanity,
    hasVote,
    moderationEnabled,
    LastEvaluatedKey: continueKey
  });
  connection.query(params, function(err, data) {
    if (err) {
      return cb(err);
    }
    cb(null, (!data || !data.Count) ? 0 : +data.Count, data.LastEvaluatedKey);
  });
};

const feedbackCountAggregator = ({ userId, pollId, type, checkProfanity, hasVote, moderationEnabled }, cb) => {
  let feedbackCount = 0;
  const onFeedbackCount = async (err, count, continueKey) => {
    if (err) {
      return cb(err);
    }
    feedbackCount += count;
    if (!continueKey) {
      return cb(null, feedbackCount);
    }
    getFeedbackCount({userId, pollId, type, checkProfanity, hasVote, moderationEnabled, continueKey }, onFeedbackCount);
  };
  getFeedbackCount({ userId, pollId, type, checkProfanity, hasVote, moderationEnabled }, onFeedbackCount);
};

export async function getCount(req, res, next) {
  try {
    const {
      user: {
        id: userId,
        email
      },
      query: {
        pollId,
        type,
        checkProfanity,
        checkModeration,
        hasVote
      }
    } = req;

    const moderationEnabled = checkModeration ? await isModerationEnabled(userId) : false;
    feedbackCountAggregator({
      userId,
      pollId,
      type: type || '',
      checkProfanity: checkProfanity || true,
      moderationEnabled,
      hasVote: hasVote === 'true' || false
    }, async (err, count) => {
      if (err) {
        console.log('Feedback getCount failed', err);
        err.status = 500;
        return next(err);
      }
      // @todo: How to reduce the frequency of sending this?
      await track({
        event_type: 'numFeedback',
        user_id: email,
        event_properties: {
          pollId,
          count,
          moderationEnabled,
          checkProfanity,
          type,
          hasVote: hasVote === 'true' || false
        }
      });
      res.json(count);
    });
  } catch (error) {
    error.status = 400;
    next(error);
  }
}

export function getLastReceived(req, res, next) {
  if (req.query.pollId && !isNaN(Number(req.query.pollId))) {
    getFeedback.lastReceivedByPollId(Number(req.query.pollId), (err, feedback) => {
      if (err) {
        console.log('error when getting last received datetime by pollId', err);
        err.status = 500;
        return next(err);
      }
      res.json(feedback);
    });
  } else {
    try {
      const { type } = req.query;
      getFeedback.lastReceivedByUserId(req.user.id, type, (err, feedback) => {
        if (err) {
          console.log('error when getting last received datetime by userId', err);
          err.status = 500;
          return next(err);
        }
        res.json(feedback);
      });
    } catch (error) {
      error.status = 400;
      next(error);
    }
  }
}

const setAuthor = (data) =>
  data.map((item) => ({
    ...item,
    authorName: item.isAnonymous ? 'Anonymous' : item.authorName,
    author: item.isAnonymous && item.accountIdType === 'phoneNumber' ? 'Anonymous' : item.author
  }));

export function getList(req, res) {
  let state = req.path.substring(req.path.lastIndexOf('/') + 1);
  if (['unread', 'archived', 'starred', 'profane'].indexOf(state) === -1) {
    state = false;
  }

  // @todo: Migrate to SLS
  getFeedback.list({
    userId: req.user.id,
    properties: {
      selected: state,
      type: req.query.type,
      pollId: +req.query.pollId
    },
    refDateTime: req.query.refDateTime,
    order: req.query.order
  }, (err, data) => {
    if (err) {
      console.error('error when getting list of feedback', err);
      return res.status(500).json('error when getting list of feedback');
    }
    res.json(setAuthor(data));
  });
}

export const getOpenFeedback = (req, res, next) => {
  if (isNaN(Number(req.query.id))) {
    return res.status(400).end();
  }
  req.pollId = +req.query.id;
  next();
};

export const getListByPollId = (req, res) => {
  const states = ['all', 'unread', 'starred', 'archived', 'profane'];
  if (!req.pollId ||
     !req.query.state ||
     states.indexOf(req.query.state) === -1) {
    return res.status(400).end();
  }

  const selector = {};
  const refDateTime = req.query.refDateTime || 0;
  if (req.query.state !== 'all') {
    selector.selected = req.query.state;
  }

  // @todo: Migrate to SLS
  getFeedback.list({
    pollId: req.pollId,
    properties: selector,
    refDateTime,
    order: 'latest'
  }, (err, data) => {
    if (err) {
      console.error('Failed to get feedback list', err);
      return res.status(500).end();
    }
    res.json(data.reverse());
  });
};

export const getCSV = (req, res) => {
  const { pollId } = req.params;
  if (isNaN(+pollId)) {
    return res.status(400).end();
  }
  pollInfo.getPollByPollId(pollId, (err, pollInfo) => {
    if (err) {
      console.log('Failed to get poll info', err);
      return res.status(500).end();
    }
    if (!pollInfo.poll_questions ||
       !pollInfo.poll_questions[0] ||
       !pollInfo.poll_questions[0].question) {
      pollInfo.poll_questions = [{
        question: 'Question'
      }];
    }
    // @todo: Migrate to SLS
    getFeedback.list({
      pollId: +pollId,
      limit: -1,
      order: 'latest'
    }, (err, data = []) => {
      if (err) {
        console.error('Failed to get feedback list', err);
        return res.status(500).end();
      }

      const [{ question: pollQuestion }] = pollInfo.poll_questions;
      const dataRows = data.map((answer) => {
        const {
          isAnonymous,
          accountIdType,
          author,
          message,
          receivedTimeStamp,
          state,
          source
        } = answer;

        const feedbackAuthor = isAnonymous
          ? 'Anonymous'
          : accountIdType === 'phoneNumber'
            ? author
            : 'Web User';

          return {
            Question: pollQuestion,
            Message: message,
            Author: feedbackAuthor,
            DateTime: new Date(receivedTimeStamp).toUTCString(),
            State: state,
            Source: source
          };
      });

      const headers = ['Question', 'Message', 'Author', 'DateTime', 'State', 'Source'];
      const parser = new json2csvParser({ fields: headers });
      const CSV = parser.parse(dataRows);
      res.attachment(`${pollQuestion}-feedback-${new Date().toLocaleString()}.csv`);
      res.send(CSV);
    });
  }, false);
};

export function insertUserIds(req, res) {
  User.findAll({
    attributes: ['userId', 'phoneNumber']
  }).then((users) => {
    let phoneNumberUserIdMap = {};
    users.forEach((user) => {
      if (user.phoneNumber) {
        phoneNumberUserIdMap[user.phoneNumber] = user.dataValues.userId;
      }
    });
    const getParams = {
      TableName: 'feedback',
      ProjectionExpression: 'feedbackId, accountId, userId',
    };
    let updateParams = {
      TableName: 'feedback',
      Key: {
        feedbackId: 0
      },
      UpdateExpression: 'set userId = :userId',
      ExpressionAttributeValues: {
        ':userId': 0,
      },
      ReturnValues: 'ALL_NEW'
    };

    connection.scan(getParams, function(err, data) {
      if (err || !data || !data.Items || !data.Items.length) {
        res.status(400).end();
      } else {
        data.Items.forEach((feedback) => {
          if (feedback.userId || !phoneNumberUserIdMap[feedback.accountId]) return;
          updateParams.Key.feedbackId = feedback.feedbackId;
          updateParams.ExpressionAttributeValues[':userId'] = +phoneNumberUserIdMap[feedback.accountId];
          connection.update(updateParams, function(err, data) {});
        });
      }
    });
  });

}

const getCSVBuilder = (headers = [], splitter = ',') => {
  const wrapString = (str = '') => `"${str}"`;
  let csv = headers.join(splitter);

  return {
    addLineData(values = []) {
      if (headers.length > values.length) {
        values.push(...new Array(headers.length - values.length).fill(''));
      }
      const textLine = values.map(wrapString).join(splitter);
      csv += `\n${textLine}`;
      return this;
    },
    getCSV() {
      return csv;
    }
  };
};

export const getAudienceQACSV = async (req, res, next) => {
  try {
    const { from, to, timezone } = req.query;

    const features = await featureLib.getFeaturesByUserId(req.user.id);

    const [feedbacks, archivedFeedbacks] = await Promise.all([
      getFeedback.list({
        userId: req.user.id,
        properties: {
          type: 'audienceQa'
        }
      }),
      getFeedback.list({
        userId: req.user.id,
        properties: {
          selected: 'archived',
          type: 'audienceQa'
        }
      })
    ]);

    feedbacks.push(...archivedFeedbacks);

    const profanityFeature = features.find((feature) => feature.name === 'profanityFilterEnabled');

    if (profanityFeature && featureLib.toJSON(profanityFeature.get()).enabled === 'true') {
      const profaneFeedbacks = await getFeedback.list({
        userId: req.user.id,
        properties: {
          selected: 'profane',
          type: 'audienceQa'
        }
      });

      feedbacks.push(...profaneFeedbacks.map((feedback) => ({
        ...feedback,
        message: `${feedback.message} (Filtered)`,
      })));
    }

    const headers = [
      'Ask question',
      'Respondent’s name',
      'Delivery Time',
      'Social upvotes (number of upvotes)',
      'State',
      'Reply',
      'Reply Time'
    ];
    const builder = getCSVBuilder(headers);

    const getState = (state) => state === 'starred' ? 'approved' : state;

    for (const feedback of feedbacks) {
      const { feedbackId, message, authorName, authorEmail, receivedTimeStamp, voteCount, state, hasReply } = feedback;

      if (
        (from ? receivedTimeStamp >= new Date(from).getTime() : true)
        && (to ? receivedTimeStamp <= new Date(to).getTime() : true)
      ) {
        const votingDate = timezone
          ? moment.tz(receivedTimeStamp, timezone).toLocaleString()
          : moment(receivedTimeStamp).toLocaleString();
        const dataRow = [message, `${authorName}${ authorEmail ? ` (${authorEmail})`: '' }`, votingDate, voteCount, getState(state)];

        if (hasReply) {
          const reply = await getFeedback.getFeedbackReply(feedbackId);
          if (reply) {
            const replyTime = timezone
              ? moment.tz(reply.receivedTimeStamp, timezone).toLocaleString()
              : moment(reply.receivedTimeStamp).toLocaleString();
            dataRow.push(reply.message, replyTime);
          }
        }

        builder.addLineData(dataRow);
      }
    }

    const generatedCSV = builder.getCSV();

    res.attachment(`Audience-Q&A-${new Date().toLocaleString()}.csv`);
    res.send(generatedCSV);
  } catch (err) {
    next(err);
  }
};
