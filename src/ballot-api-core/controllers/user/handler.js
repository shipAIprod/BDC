import BallotError from '../../lib/BallotError';
import errorHandler from '../../lib/errorHandler';
import * as userLib from '../../lib/user';
import * as featureLib from '../../lib/feature';
import * as userTokenLib from '../../lib/userToken';
import * as response from '../../lib/response';
import * as gameVoter from '../game/voter';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import * as voterPointsLib from '../../lib/voterPoints';
import * as feedbackLib from '../../lib/feedback';
import * as gamingLib from '../../lib/gamification';
import * as audienceQaHandler from '../audienceQa/handler';
import { get } from 'lodash';

const producerModeLink = `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}/on-air/producer`;

// Helper function to get account name from path
export const getAccountName = (path) => {
  try {
    const { accountName } = path;
    if (!accountName || typeof accountName !== 'string') {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_ACCOUNT_NAME',
        statusCode: 400,
      });
    }
    return accountName;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ACCOUNT_NAME',
      statusCode: 400,
    });
  }
};

const getEnabledLinks = (token, permissions) => {
  return {
    producerMode: permissions.producerMode
      ? `${producerModeLink}?token=${token}`
      : null,
  };
};

const attachUser = async (event, res, next) => {
  const accountName = getAccountName(event.params);
  const { pollGroupId } = event.query;
  let user = await userLib.getByAccountName(accountName);
  if (!user) {
    throw new BallotError({
      id: 'ATTACH_USER',
      message: 'User not found',
      statusCode: 404,
    });
  }
  user.gameLogo = '';

  event.data = {
    ...event.data,
    user,
  };

  if (pollGroupId) {
    const { isOptInEnabled, optInText, gameLogo } =
      await pollGroupLib.getPollGroupById(pollGroupId);
    event.data.isOptInEnabled = isOptInEnabled;
    event.data.optInText = optInText;
    user.gameLogo = get(gameLogo, 'uri');
  } else {
    if (!user.gamify) {
      const { pollId } = (await pollLib.getActivePollIdByUserId(
        +user.userId
      )) || { pollId: null };
      const { isOptInEnabled, optInText } = pollId
        ? await pollLib.getById(pollId)
        : { isOptInEnabled: false, optInText: '' };
      event.data.isOptInEnabled = isOptInEnabled;
      event.data.optInText = optInText;
    }
  }
  next();
};

export const getVoterQuestionsWithReplies = async (req, res) => {
  try {
    const { accountName, voterId } = req.params;
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_VOTER_QUESTIONS_WITH_REPLIES',
        statusCode: 404,
      });
    }
    const questions = await feedbackLib.getVoterQuestions({
      voterId,
      limit: 100,
    });
    res.send(response.success(questions));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getWordCloudList = async (req, res) => {
  try {
    const { accountName, pollId } = req.params;
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_WORD_CLOUD_LIST',
        statusCode: 404,
      });
    }
    const wordCloud = await feedbackLib.list({
      pollId: +pollId,
      userId: +user.userId,
      properties: { type: 'wordCloud' },
    });
    res.send(response.success(wordCloud));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getQaList = async (req, res) => {
  try {
    const { accountName, pollId } = req.params;
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_QA_LIST',
        statusCode: 404,
      });
    }
    const qaList = await feedbackLib.list({
      pollId: +pollId,
      userId: +user.userId,
      properties: { type: 'qa' },
    });
    res.send(response.success(qaList));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getFeedbackCount = async (req, res) => {
  try {
    const { accountName } = req.params;
    const { pollId, type, checkProfanity, checkArchived, hasVote } = req.query;
    if (!accountName || typeof accountName !== 'string') {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_FEEDBACK_COUNT',
        statusCode: 400,
      });
    }
    const user = await userLib.getByAccountName(accountName);
    const { userId, feedbackModerationEnabled: moderationEnabled } = user;
    res.send(
      response.success(
        await audienceQaHandler.getCount({
          userId,
          pollId,
          moderationEnabled,
          type: type || '',
          checkProfanity: checkProfanity || true,
          checkArchived: checkArchived || true,
          hasVote: hasVote === 'true' || false,
        })
      )
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getVoterQuestionCount = async (req, res) => {
  try {
    const { accountName, voterId } = req.params;
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_VOTER_QUESTION_COUNT',
        statusCode: 404,
      });
    }
    const count = await feedbackLib.getVoterQuestionCount({
      voterId,
      userId: +user.userId,
    });
    res.send(response.success({ count }));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserFeatures = async (req, res) => {
  try {
    const accountName = getAccountName(req.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_USER_FEATURES',
        statusCode: 404,
      });
    }
    res.send(response.success(await featureLib.getByUserId(+user.userId)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const generateUserToken = async (req, res) => {
  try {
    const accountName = getAccountName(req.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GENERATE_USER_TOKEN',
        statusCode: 404,
      });
    }
    const permissions = {
      producerMode: true,
    };
    // getByAccountName returns the model's `id` attribute; there is no `userId` key.
    const userToken = await userTokenLib.generateUserToken(
      +user.id,
      permissions
    );
    res.send(
      response.success({
        userTokenId: userToken.userTokenId,
        enabledLinks:
          userToken.token && getEnabledLinks(userToken.token, permissions),
      })
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getTokenByAccountName = async (req, res) => {
  try {
    const accountName = getAccountName(req.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_USER_TOKEN',
        statusCode: 404,
      });
    }
    // getByAccountName returns the model's `id` attribute; there is no `userId` key.
    const userToken = await userTokenLib.getTokenByUser(+user.id);
    res.send(
      response.success(
        !userToken
          ? {}
          : {
              producerMode: userToken.producerMode,
              userTokenId: userToken.userTokenId,
              enabledLinks:
                userToken.token &&
                getEnabledLinks(userToken.token, {
                  producerMode: userToken.producerMode,
                }),
              expired:
                new Date().getTime() > new Date(userToken.expiresAt).getTime(),
            }
      )
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const deleteUserToken = async (req, res) => {
  try {
    const accountName = getAccountName(req.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'DELETE_USER_TOKEN',
        statusCode: 404,
      });
    }
    const { userTokenId } = req.params;
    if (!userTokenId) {
      throw new BallotError({
        message: 'Missing Parameters',
        id: 'DELETE_USER_TOKEN',
        statusCode: 400,
      });
    }
    const userToken = await userTokenLib.getUserTokenById(userTokenId);
    if (!userToken) {
      throw new BallotError({
        message: 'Token not found',
        id: 'DELETE_USER_TOKEN',
        statusCode: 404,
      });
    }
    // getByAccountName returns the model's `id` attribute; there is no `userId` key.
    const deleted = await userTokenLib.deleteUserToken(+user.id, userToken.token);
    if (!deleted) {
      // The token was found above but nothing was deleted (e.g. a concurrent delete).
      return res.status(404).json({ error: 'Token not found' });
    }
    // Send an object, never the bare row count: Express 4 treats res.send(<number>)
    // as a status code, and the request then never gets a response.
    return res.send(response.success({ deleted }));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserGamingSettings = [
  attachUser,
  (req, res) => {
    const {
      data: {
        user: { gamingPollGroups = [], gamify = false, gameLogo = '' },
        isOptInEnabled,
        optInText,
      },
    } = req;

    res.json(
      response.success({
        gamingPollGroups,
        gamify,
        gameLogo,
        isOptInEnabled,
        optInText,
      })
    );
  },
];

export const getLeaderboard = async (req, res) => {
  try {
    const accountName = req.params.accountName;
    const pageNumber = req.query.pageNumber || 1;
    const limit = req.query.limit || 5;
    if (req.service === 'ping') {
      return [];
    }
    const voters = await gameVoter.getAll(accountName, true);
    res.send(
      response.success(
        voters
          .slice((pageNumber - 1) * limit, pageNumber * limit)
          .map(({ name, points, voterId, picture }) => ({
            name,
            points,
            picture,
            voterId,
          }))
      )
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getLeaderBoardByPollGroup = async (req, res) => {
  try {
    const { accountName, pollGroupId } = req.params;
    const limit = req.query.limit;
    const votersHistory = await voterPointsLib.getLeaderBoardByPollGroup(
      accountName,
      pollGroupId,
      limit
    );
    res.send(response.success(votersHistory));
  } catch (err) {
    console.error(err);
    res.send(response.failure(err));
  }
};

export const getVoterDirectory = async (req, res) => {
  try {
    const userId = req.user.id;
    const pageNumber = req.query.pageNumber || 1;
    const limit = req.query.limit || 5;

    const { accountName } = await userLib.getById(userId);

    console.log('🚀 ~ getVoterDirectory ~ accountName:', accountName);
    const voters = await gameVoter.getAll(accountName);
    const votersCount = voters.length;
    res.send(
      response.success({
        count: votersCount,
        voters: voters
          .slice((pageNumber - 1) * limit, pageNumber * limit)
          .map(
            ({
              name,
              email,
              extras,
              points,
              voterId,
              picture,
              provider,
              lastLoginDate,
              birthday,
            }) => ({
              name,
              email,
              extras,
              points,
              voterId,
              picture,
              provider,
              lastLoginDate,
              birthday,
            })
          ),
      })
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getRandomWinner = async (req, res) => {
  try {
    const userId = req.user.id;
    const { range, strategy } = req.query;
    const { accountName } = await userLib.getById(userId);
    let dateStart = new Date();
    if (range === 'day') {
      dateStart.setUTCHours(0, 0, 0, 0);
    } else if (range === 'week') {
      dateStart.setDate(dateStart.getDate() - 7);
    } else if (range === 'month') {
      dateStart.setDate(dateStart.getDate() - 30);
    } else if (range === 'year') {
      dateStart.setDate(dateStart.getDate() - 365);
    } else {
      dateStart.setDate(dateStart.getDate() - 9999999);
    }
    const voters = await gameVoter.getAll(accountName);
    res.send(
      response.success(
        gamingLib.getWinner({
          voters,
          strategy,
          dateStart,
        })
      )
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};
