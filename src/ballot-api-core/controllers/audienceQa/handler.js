import BallotError from '../../lib/BallotError';
import errorHandler from '../../lib/errorHandler';
import * as userLib from '../../lib/user';
import * as feedbackLib from '../../lib/feedback';
import * as featureLib from '../../lib/feature';
import * as response from '../../lib/response';
import { publishToSNS } from '../../services/publishToSNS';
import Feedback from '../../../models/feedback';
import { Op } from 'sequelize';
import { list as feedbackList } from '../../../controllers/feedback/get';

export const getList = async (req, res) => {
  try {
    let userId = +req.user.id || null;
    const { accountName } = req.params || {};
    if (!userId && !accountName) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'AUDIENCE_QA_GET_LIST',
        statusCode: 401,
      });
    }
    const { pollId, refDateTime, order, type, sortBy, checkModeration, limit, selected, replies } =
      req.query || {};

    if (!userId && accountName) {
      const user = await userLib.getByAccountName(accountName);
      userId = +user.userId;
    }

    let properties = { type, sortBy };
    if (selected) properties.selected = selected;
    if (pollId) properties.pollId = pollId;

    // Handle moderation
    if (checkModeration === 'true') {
      const moderationEnabled = await featureLib.isFeatureEnabled({
        name: 'feedbackModerationEnabled',
        userId,
      });
      if (moderationEnabled) {
        properties.selected = 'starred';
      }
    }

    // Call the list function from get.js
    const feedbacks = await feedbackList(
      {
        pollId: pollId ? +pollId : undefined,
        userId: userId ? +userId : undefined,
        properties,
        refDateTime,
        order,
        limit: limit ? +limit : undefined,
      },
      null,
    );

    // Fetch replies if needed
    if (replies) {
      await Promise.all(
        feedbacks.map(async (feedback) => {
          if (feedback.hasReply) {
            feedback.children = await feedbackLib.getRepliesForFeedback(feedback.feedbackId);
          }
        }),
      );
    }
    res.send(response.success(feedbacks));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

const getCountQueryParams = ({
  userId,
  pollId,
  type,
  checkProfanity,
  checkArchived,
  hasVote,
  moderationEnabled,
  LastEvaluatedKey,
}) => {
  const where = {
    userId: +userId,
    parentFeedbackId: null,
  };

  if (pollId && !isNaN(+pollId)) {
    where.pollId = +pollId;
  }

  if (type) {
    where.type = type;
  }

  if (moderationEnabled) {
    where.state = 'starred';
  } else {
    const excludedStates = [];
    if (checkProfanity) {
      excludedStates.push('profane');
    }
    if (checkArchived) {
      excludedStates.push('archived');
    }
    if (excludedStates.length > 0) {
      where.state = {
        [Op.notIn]: excludedStates,
      };
    }
  }

  if (hasVote) {
    where.voteCount = {
      [Op.gt]: 0,
    };
  }

  return {
    where,
    limit: LastEvaluatedKey ? 1 : undefined,
    offset: LastEvaluatedKey ? LastEvaluatedKey : undefined,
  };
};

const getCountService = async ({
  userId,
  pollId,
  type,
  checkProfanity,
  checkArchived,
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
      checkArchived,
      hasVote,
      moderationEnabled,
      LastEvaluatedKey: continueKey,
    });
    const count = await Feedback.count(params);
    return { Count: count };
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_COUNT', statusCode: 400 });
  }
};

export const getCount = async (
  { userId, pollId, type, checkProfanity, checkArchived, hasVote, moderationEnabled, continueKey },
  count = 0,
) => {
  const data = await getCountService({
    userId,
    pollId,
    type,
    checkProfanity,
    checkArchived,
    hasVote,
    moderationEnabled,
    continueKey,
  });
  count += !data || !data.Count ? 0 : +data.Count;
  if (data.LastEvaluatedKey) {
    await getCount(
      {
        userId,
        pollId,
        type,
        checkProfanity,
        checkArchived,
        hasVote,
        moderationEnabled,
        continueKey: data.LastEvaluatedKey,
      },
      count,
    );
  } else {
    return count;
  }
};

export const logAudienceQuestion = async function (event, res) {
  try {
    const { feedback, voterId, accountName, authorName, authorEmail } = event.body;

    if (
      !accountName ||
      !feedback ||
      !feedback.trim().length ||
      !voterId ||
      !voterId.trim().length
    ) {
      res.send(
        response.failure({
          status: 400,
          message: 'Missing parameters',
        }),
      );
    }
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'LOG_AUDIENCE_QUESTION',
        statusCode: 404,
      });
    }
    const request = {
      userId: +user.userId,
      accountId: +user.userId,
      accountIdType: 'userId',
      authorName: authorName || 'Anonymous',
      authorEmail: authorEmail || '',
      voterId,
      feedback,
      voteCount: 0,
      pollId: -1,
      source: 'WEB',
      feedbackType: 'audienceQa',
      type: ['Feedback'],
      accountName,
    };
    await publishToSNS(request, null);
    res.send(response.success({ voterId }));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};
