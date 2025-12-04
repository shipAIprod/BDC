import { Parser as json2csvParser } from 'json2csv';
import moment from 'moment-timezone';
import { Op } from 'sequelize';

import Feedback from '../../models/feedback';
import User from '../../models/user';
import * as getFeedback from '../../controllers/feedback/get';
import { isModerationEnabled } from '../../controllers/qa';
import * as featureLib from '../../lib/features';
import * as pollLib from '../../lib/poll';
import BallotError from '../../lib/errors/BallotError';

const getCountQueryParams = ({
  userId,
  pollId,
  type,
  checkProfanity,
  hasVote,
  moderationEnabled,
  LastEvaluatedKey,
}) => {
  const where = {
    userId: +userId,
  };

  if (pollId && !isNaN(+pollId)) {
    where.pollId = +pollId;
  }

  if (type) {
    where.type = type;
  }

  if (moderationEnabled) {
    where.state = 'starred';
  } else if (checkProfanity) {
    where.state = {
      [Op.ne]: 'profane',
    };
  }

  if (hasVote) {
    where.voteCount = {
      [Op.gt]: 0,
    };
  }

  return {
    where,
    offset: LastEvaluatedKey ? LastEvaluatedKey : 0,
    limit: 1000, // Using a reasonable limit for pagination
  };
};

const getFeedbackCount = async ({
  userId,
  pollId,
  type,
  checkProfanity,
  hasVote,
  moderationEnabled,
  continueKey,
}) => {
  try {
    const params = getCountQueryParams({
      userId,
      pollId,
      type,
      checkProfanity,
      hasVote,
      moderationEnabled,
      LastEvaluatedKey: continueKey,
    });

    const count = await Feedback.count(params);
    return { count, lastEvaluatedKey: params.offset + params.limit };
  } catch (err) {
    throw err;
  }
};

const feedbackCountAggregator = async ({
  userId,
  pollId,
  type,
  checkProfanity,
  hasVote,
  moderationEnabled,
}) => {
  let feedbackCount = 0;
  let continueKey = 0;

  while (true) {
    const { count, lastEvaluatedKey } = await getFeedbackCount({
      userId,
      pollId,
      type,
      checkProfanity,
      hasVote,
      moderationEnabled,
      continueKey,
    });

    feedbackCount += count;
    if (count < 1000) {
      break;
    }
    continueKey = lastEvaluatedKey;
  }

  return feedbackCount;
};

export async function getCount(req, res, next) {
  try {
    const {
      user: { id: userId, email },
      query: { pollId, type, checkProfanity, checkModeration, hasVote },
    } = req;

    const moderationEnabled = checkModeration
      ? await isModerationEnabled(userId)
      : false;

    const count = await feedbackCountAggregator({
      userId,
      pollId,
      type: type || '',
      checkProfanity: checkProfanity || true,
      moderationEnabled,
      hasVote: hasVote === 'true' || false,
    });

    res.json(count);
  } catch (error) {
    console.log('Feedback getCount failed', error);
    error.status = 500;
    next(error);
  }
}

export function getLastReceived(req, res, next) {
  if (req.query.pollId && !isNaN(Number(req.query.pollId))) {
    getFeedback.lastReceivedByPollId(
      Number(req.query.pollId),
      (err, feedback) => {
        if (err) {
          console.log(
            'error when getting last received datetime by pollId',
            err
          );
          err.status = 500;
          return next(err);
        }
        res.json(feedback);
      }
    );
  } else {
    try {
      const { type } = req.query;
      getFeedback.lastReceivedByUserId(req.user.id, type, (err, feedback) => {
        if (err) {
          console.log(
            'error when getting last received datetime by userId',
            err
          );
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
    author:
      item.isAnonymous && item.accountIdType === 'phoneNumber'
        ? 'Anonymous'
        : item.author,
  }));

export function getList(req, res) {
  let state = req.path.substring(req.path.lastIndexOf('/') + 1);
  if (['unread', 'archived', 'starred', 'profane'].indexOf(state) === -1) {
    state = false;
  }

  // @todo: Migrate to SLS
  getFeedback.list(
    {
      userId: req.user.id,
      properties: {
        selected: state,
        type: req.query.type,
        pollId: +req.query.pollId,
      },
      refDateTime: req.query.refDateTime,
      order: req.query.order,
    },
    (err, data) => {
      if (err) {
        console.error('error when getting list of feedback', err);
        return res.status(500).json('error when getting list of feedback');
      }
      res.json(setAuthor(data));
    }
  );
}

export const getOpenFeedback = (req, res, next) => {
  if (isNaN(Number(req.query.id))) {
    return res.status(400).end();
  }
  req.pollId = +req.query.id;
  next();
};

/** @type {import('express').RequestHandler} */
export const getListByPollId = async (req, res, next) => {
  try {
    const states = ['all', 'unread', 'starred', 'archived', 'profane'];
    const {
      pollId,
      query: { state, checkModeration, refDateTime = 0 },
    } = req;
    if (!(pollId && (checkModeration || (state && states.includes(state))))) {
      return res.sendStatus(400);
    }

    const poll = await pollLib.get.byId(pollId);
    const moderationEnabled =
      checkModeration === 'true' && poll.poll_setting.feedbackModerationEnabled;

    const where = {
      pollId,
    };

    if (moderationEnabled) {
      where.state = 'starred';
    } else if (state !== 'all') {
      where.state = state;
    }

    if (refDateTime) {
      where.receivedTimeStamp = {
        [Op.gt]: new Date(refDateTime),
      };
    }

    const list = await Feedback.findAll({
      where,
      order: [['receivedTimeStamp', 'DESC']],
    });

    res.json(list.map((item) => item.get({ plain: true })).reverse());
  } catch (err) {
    next(err);
  }
};

export const getCSV = async (req, res, next) => {
  try {
    const { pollId } = req.params;
    if (isNaN(+pollId)) {
      throw new BallotError({
        id: 'GET_CSV',
        message: 'Invalid pollId',
        statusCode: 400,
      });
    }

    const pollInfo = await pollLib.get.byId(pollId);

    if (
      !pollInfo.poll_questions ||
      !pollInfo.poll_questions[0] ||
      !pollInfo.poll_questions[0].question
    ) {
      pollInfo.poll_questions = [
        {
          question: 'Question',
        },
      ];
    }

    const list = await Feedback.findAll({
      where: { pollId: +pollId },
      order: [['receivedTimeStamp', 'DESC']],
    });

    const [{ question: pollQuestion }] = pollInfo.poll_questions;
    const dataRows = list.map((answer) => {
      const {
        isAnonymous,
        accountIdType,
        author,
        authorEmail,
        message,
        receivedTimeStamp,
        state,
        source,
      } = answer.get({ plain: true });

      const feedbackAuthor = isAnonymous
        ? 'Anonymous'
        : accountIdType === 'phoneNumber'
        ? author
        : (authorEmail || 'Web User');

      return {
        Question: pollQuestion,
        Message: message,
        Author: feedbackAuthor,
        DateTime: new Date(receivedTimeStamp).toUTCString(),
        State: state,
        Source: source,
      };
    });

    const headers = [
      'Question',
      'Message',
      'Author',
      'DateTime',
      'State',
      'Source',
    ];
    const parser = new json2csvParser({ fields: headers });
    const CSV = parser.parse(dataRows);
    res.attachment(
      `${pollQuestion}-feedback-${new Date().toLocaleString()}.csv`
    );
    res.send(CSV);
  } catch (err) {
    next(err);
  }
};

// IMPORTANT: This function wont be needed once the migration is complete
// export function insertUserIds(req, res) {
//   User.findAll({
//     attributes: ['userId', 'phoneNumber'],
//   }).then((users) => {
//     let phoneNumberUserIdMap = {};
//     users.forEach((user) => {
//       if (user.phoneNumber) {
//         phoneNumberUserIdMap[user.phoneNumber] = user.dataValues.userId;
//       }
//     });
//     const getParams = {
//       TableName: 'feedback',
//       ProjectionExpression: 'feedbackId, accountId, userId',
//     };
//     let updateParams = {
//       TableName: 'feedback',
//       Key: {
//         feedbackId: 0,
//       },
//       UpdateExpression: 'set userId = :userId',
//       ExpressionAttributeValues: {
//         ':userId': 0,
//       },
//       ReturnValues: 'ALL_NEW',
//     };

//     connection.scan(getParams, function (err, data) {
//       if (err || !data || !data.Items || !data.Items.length) {
//         res.status(400).end();
//       } else {
//         data.Items.forEach((feedback) => {
//           if (feedback.userId || !phoneNumberUserIdMap[feedback.accountId])
//             return;
//           updateParams.Key.feedbackId = feedback.feedbackId;
//           updateParams.ExpressionAttributeValues[':userId'] =
//             +phoneNumberUserIdMap[feedback.accountId];
//           connection.update(updateParams, function (err, data) {});
//         });
//       }
//     });
//   });
// }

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
    },
  };
};

export const getAudienceQACSV = async (req, res, next) => {
  try {
    const { from, to, timezone } = req.query;

    const features = await featureLib.getFeaturesByUserId(req.user.id);

    const [feedbacks, archivedFeedbacks] = await Promise.all([
      Feedback.findAll({
        where: {
          userId: req.user.id,
          type: 'audienceQa',
        },
      }),
      Feedback.findAll({
        where: {
          userId: req.user.id,
          type: 'audienceQa',
          state: 'archived',
        },
      }),
    ]);

    const allFeedbacks = [...feedbacks, ...archivedFeedbacks];

    const profanityFeature = features.find(
      (feature) => feature.name === 'profanityFilterEnabled'
    );

    if (
      profanityFeature &&
      featureLib.toJSON(profanityFeature.get()).enabled === 'true'
    ) {
      const profaneFeedbacks = await Feedback.findAll({
        where: {
          userId: req.user.id,
          type: 'audienceQa',
          state: 'profane',
        },
      });

      allFeedbacks.push(
        ...profaneFeedbacks.map((feedback) => ({
          ...feedback.get({ plain: true }),
          message: `${feedback.message} (Filtered)`,
        }))
      );
    }

    const headers = [
      'Ask question',
      "Respondent's name",
      'Email',
      'Delivery Time',
      'Social upvotes (number of upvotes)',
      'State',
      'Reply',
      'Reply Time',
    ];
    const builder = getCSVBuilder(headers);

    const getState = (state) => (state === 'starred' ? 'approved' : state);

    for (const feedback of allFeedbacks) {
      const {
        feedbackId,
        message,
        authorName,
        authorEmail,
        receivedTimeStamp,
        voteCount,
        state,
        hasReply,
      } = feedback.get({ plain: true });

      if (
        (from ? receivedTimeStamp >= new Date(from).getTime() : true) &&
        (to ? receivedTimeStamp <= new Date(to).getTime() : true)
      ) {
        const votingDate = timezone
          ? moment.tz(receivedTimeStamp, timezone).toLocaleString()
          : moment(receivedTimeStamp).toLocaleString();
        const dataRow = [
          message,
          authorName,
          authorEmail || '',
          votingDate,
          voteCount,
          getState(state),
        ];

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
