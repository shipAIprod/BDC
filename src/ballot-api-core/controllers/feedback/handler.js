import BallotError from '../../lib/BallotError';
import errorHandler from '../../lib/errorHandler';
import * as userLib from '../../lib/user';
import * as feedbackLib from '../../lib/feedback';
import * as featureLib from '../../lib/feature';
import * as response from '../../lib/response';
import * as webPollLib from '../../lib/webPoll';
import * as recaptchaLib from '../../lib/recaptcha';
import * as client from '../../lib/client';
import { isVoteAllowed } from '../../services/webVoting';
import { publishToSNS } from '../../services/publishToSNS';
import { v4 as uuidv4 } from 'uuid';
import Feedback from '../../../models/feedback';
import FeedbackVoter from '../../../models/feedback_voter';
import { Op } from 'sequelize';

const validateParams = async (req, res, next) => {
  try {
    const { accountName, pollId } = req.params;
    if (
      !accountName ||
      typeof accountName !== 'string' ||
      !accountName.trim().length ||
      !pollId ||
      isNaN(Number(pollId))
    ) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_WORD_CLOUD_LIST',
        statusCode: 400,
      });
    }
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        id: 'ATTACH_USER',
        message: 'User not found',
        statusCode: 404,
      });
    }

    const poll = { pollId };
    req.data = {
      ...req.data,
      user,
      poll,
    };
    next();
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

const getList = async (req) => {
  try {
    const { refDateTime, order, sortBy, checkModeration, limit, selected } = req.query;

    const { pollId, accountName } = req.params;
    let userId = null;
    if (accountName) {
      const user = await userLib.getByAccountName(accountName);
      userId = user ? user.userId : null;
    }

    const stateExpression = selected ? { selected } : {};
    stateExpression.pollId = +pollId;

    if (sortBy) {
      stateExpression.sortBy = sortBy;
    }

    if (checkModeration === 'true') {
      const moderationEnabled = await featureLib.isFeatureEnabledForPoll({
        name: 'feedbackModerationEnabled',
        pollId,
      });
      if (moderationEnabled) {
        stateExpression.selected = 'starred';
      }
    }

    return await feedbackLib.list({
      userId: userId ? +userId : null,
      properties: stateExpression,
      refDateTime: refDateTime,
      order,
      limit,
    });
  } catch (e) {
    await errorHandler(e);
    return response.failure(e);
  }
};

export const getWordCloudWeightedList = async (req, res) => {
  try {
    const listResult = await getList(req);

    // Check if getList returned an error response instead of an array
    if (!Array.isArray(listResult)) {
      return res.send(response.failure(listResult));
    }

    res.send(
      response.success(
        Object.values(
          listResult.reduce((r, e) => {
            const key = e.message.trim();
            if (!r[key]) {
              r[key] = { tag: e.message.trim(), weight: 1 };
            } else {
              r[key].weight += 1;
            }
            return r;
          }, {}),
        ),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getQuestionAnswerList = async (req, res) => {
  try {
    res.send(response.success(await getList(req)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

// Feedback voting functions
const getFeedbackVotes = async (feedbackId, voterId) => {
  const votes = await FeedbackVoter.findAll({
    where: {
      voterId,
      feedbackId,
    },
  });
  return {
    Count: votes.length,
    Items: votes.map((vote) => vote.get({ plain: true })),
  };
};

const updateVoteCount = async (voterId, feedbackId, voteCount = 1) => {
  voteCount = !isNaN(+voteCount) && [-1, 1].indexOf(+voteCount) !== -1 ? +voteCount : 0;

  const feedback = await Feedback.findByPk(feedbackId);
  if (!feedback || feedback.author === voterId) {
    throw new BallotError({
      message: 'Invalid feedback or author voting for own feedback',
      id: 'UPDATE_VOTE_COUNT',
      statusCode: 400,
    });
  }

  if (voteCount === -1 && feedback.voteCount < 1) {
    throw new BallotError({
      message: 'Cannot remove vote when count is 0',
      id: 'UPDATE_VOTE_COUNT',
      statusCode: 400,
    });
  }

  await Feedback.update(
    { voteCount: feedback.voteCount + voteCount },
    {
      where: {
        feedbackId,
        author: { [Op.ne]: voterId },
      },
    },
  );

  const updatedFeedback = await Feedback.findByPk(feedbackId);
  return {
    Attributes: updatedFeedback.get({ plain: true }),
  };
};

const saveVoter = async (voterId, feedbackId) => {
  await FeedbackVoter.create({
    voteId: uuidv4(),
    voterId,
    feedbackId,
    dateTime: new Date(),
  });
};

const removeVote = async (voteId) => {
  await FeedbackVoter.destroy({
    where: { voteId },
  });
};

const getFeedbacksVotedByUser = async (voterId) => {
  const votes = await FeedbackVoter.findAll({
    where: { voterId },
  });
  return {
    Count: votes.length,
    Items: votes.map((vote) => vote.get({ plain: true })),
  };
};

const allowedToReply = async (feedbackId, accountId) => {
  try {
    const feedback = await Feedback.findByPk(feedbackId);
    if (!feedback || feedback.accountId !== +accountId) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'NOT_ALLOWED_TO_REPLY',
        statusCode: 401,
      });
    }
  } catch (e) {
    await errorHandler(e);
    return response.failure(e);
  }
};

export const voteForFeedback = async function (event, res) {
  try {
    if (!event.body) {
      res.send(response.success({}));
    }
    const { voterId, feedbackId, voteCount } = event.body;
    const returnData = {};
    if (!voterId || !feedbackId || !voteCount) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 400,
      });
    }
    const feedback = await feedbackLib.getFeedbackById(feedbackId);
    if (!feedback) {
      throw new BallotError({
        message: 'Feedback not found',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 404,
      });
    }
    if (feedback.author === voterId) {
      throw new BallotError({
        message: 'You are not allowed to vote for your own question',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 400,
      });
    }
    const feedbackVotes = await getFeedbackVotes(feedbackId, voterId);
    if (feedbackVotes.Count && +voteCount === 1) {
      throw new BallotError({
        message: 'You are allowed to vote only once',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 400,
      });
    }
    const { accountName } = feedback.userId ? await userLib.getById(feedback.userId) : '';
    const { Attributes: data } = await updateVoteCount(voterId, feedbackId, voteCount);
    if ((data || {}).feedbackId) {
      if (+voteCount === 1) {
        await saveVoter(voterId, feedbackId);
        returnData.voteAdded = true;
      } else if (+voteCount === -1 && feedbackVotes.Count && feedbackVotes.Items[0].voteId) {
        await removeVote(feedbackVotes.Items[0].voteId);
        returnData.voteRemoved = true;
      }
    }
    accountName &&
      (await client.broadcast({
        resource: 'user',
        instance: accountName,
        event: 'feedback',
        data: {
          delta: true,
          set: [
            {
              action: 'vote',
              feedbackId,
              voterId,
              feedback: data,
              ...returnData,
            },
          ],
        },
      }));
    res.send(response.success(returnData));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const feedbackListVotedByUser = async (req, res) => {
  try {
    const { voterId } = req.params;
    if (!voterId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'FEEDBACK_LIST_VOTED_BY_USER',
        statusCode: 400,
      });
    }
    const list = await getFeedbacksVotedByUser(voterId);
    res.send(response.success(list));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const replyToQuestion = async (req, res) => {
  try {
    const { message, feedbackId, accountId, accountName } = req.body;

    if (!accountId || isNaN(Number(accountId))) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'REPLY_TO_QUESTION',
        statusCode: 401,
      });
    }
    if (!feedbackId || !message) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'REPLY_TO_QUESTION',
        statusCode: 400,
      });
    }
    await allowedToReply(feedbackId, accountId);
    await publishToSNS(
      {
        accountId,
        userId: accountId,
        voterId: accountId,
        accountIdType: 'userId',
        pollId: -1,
        accountName,
        source: 'source',
        parentFeedbackId: feedbackId,
        feedback: message,
        type: ['Feedback'],
      },
      null,
    );
    await feedbackLib.markHasReply(feedbackId);
    res.send(response.success());
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getRepliesForFeedback = async (req, res) => {
  try {
    const { feedbackId } = req.params;

    if (!feedbackId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_REPLY_FOR_FEEDBACK',
        statusCode: 400,
      });
    }
    res.send(response.success(await feedbackLib.getRepliesForFeedback(feedbackId)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const logWebFeedback = async (event, res) => {
  try {
    console.log('logWebFeedback: ', JSON.stringify(event.body));
    const { pollId: _pollId, message, voterId, recaptchaToken, authorName, authorEmail } = event.body;
    const pollId = _pollId && Number(_pollId);
    if (isNaN(pollId) || !message || !message.trim().length || !voterId || !voterId.trim().length) {
      res.send(
        response.failure({
          status: 400,
          message: 'Missing parameters',
        }),
      );
    }

    const request = {
      pollId,
      voterId,
      source: 'WEB',
      feedback: message.trim(),
      type: ['Feedback'],
      dateTime: new Date().toUTCString(),
      authorName: authorName || '',
      authorEmail: authorEmail || '',
    };

    const poll = await webPollLib.getByPollId(pollId);

    const canVote = await isVoteAllowed({
      voterId,
      pollId,
      userId: poll.userId,
    });

    if (!canVote) {
      throw new BallotError({
        message: 'Already voted',
        id: 'VOTE_NOT_ALLOWED',
        statusCode: 403,
      });
    }

    if (!poll) {
      res.send(
        response.failure({
          status: 404,
          message: 'Poll not found',
        }),
      );
    }

    request.userId = poll.userId;
    request.accountId = poll.userId;
    request.accountIdType = 'userId';

    const { captchaEnabled } = await featureLib.getByUserId(+request.userId);
    captchaEnabled && (await recaptchaLib.checkVoteRecaptchaToken(recaptchaToken));

    await publishToSNS(request, poll);
    res.send(
      response.success({
        status: 200,
        message: 'Received web feedback',
      }),
    );
  } catch (err) {
    console.error(`Failed to log web feedback: [${err.message}]`, err);
    res.send(
      response.failure({
        status: 500,
        message: err.message,
      }),
    );
  }
};
