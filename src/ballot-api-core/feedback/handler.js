import BallotError from '../lib/BallotError';
import errorHandler from '../lib/errorHandler';
import * as middlewareLib from '../utils/middleware';
import * as userLib from '../lib/user';
import * as feedbackLib from '../lib/feedback';
import * as featureLib from '../lib/feature';
import * as response from '../lib/response';

const validateParams = async (event, res) => {
  try {
    const {
      pathParameters: { accountName, pollId },
    } = event;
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
    event.data = {
      ...event.data,
      user,
      poll,
    };
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

const getList = async (event) => {
  try {
    const { refDateTime, order, sortBy, checkModeration, limit, selected } =
      event.queryStringParameters;

    const {
      poll: { pollId },
      user: { userId },
    } = event.data;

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
      userId,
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

const getWordCloudWeightedList = async (event, res) => {
  try {
    res.send(
      response.success(
        Object.values(
          (await getList(event)).reduce((r, e) => {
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

const getQuestionAnswerList = async (event, res) => {
  try {
    res.send(response.success(await getList(event)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getWordCloudList = middlewareLib.chain(validateParams, getWordCloudWeightedList);

export const getQaList = middlewareLib.chain(validateParams, getQuestionAnswerList);
