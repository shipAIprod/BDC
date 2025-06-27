import { BallotError } from '../../../lib/errors/BallotError.js';
import { response } from '../../lib/response.js';
import { errorHandler } from '../../lib/errorHandler.js';
import { getAccountName } from '../user/handler.js';
import * as pollLib from '../../lib/poll.js';
import * as webPollLib from '../../lib/webPoll.js';
import * as keywordLib from '../../lib/keywords.js';
import * as pollVotersLib from '../../lib/pollVoters.js';
import * as voteLogsLib from '../../lib/voteLogs.js';
import * as userLib from '../../lib/user.js';

export const processVote = async (event, res) => {
  try {
    const {
      body: { pollId, voterId, answerId, answerText, voteId, accountName },
    } = event;
    const data = await pollLib.processVote({
      pollId: +pollId,
      voterId,
      answerId: +answerId,
      answerText,
      voteId,
      accountName,
    });
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getActivePollIdByAccountName = async (event, res) => {
  try {
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_ACTIVE_POLL_ID_BY_ACCOUNT_NAME',
        statusCode: 404,
      });
    }
    let poll = await pollLib.getActivePollIdByUserId(+user.userId);
    const { whitelistId } = await pollLib.getById(poll.pollId);
    poll.whitelistId = whitelistId;

    res.send(response.success(poll));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollSettingsByAccountName = async (event, res) => {
  try {
    const {
      query: { voterId },
    } = event;
    const accountName = getAccountName(event.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_POLL_SETTINGS_BY_ACCOUNT_NAME',
        statusCode: 404,
      });
    }
    let { pollId } = (await pollLib.getActivePollIdByUserId(+user.userId)) || { pollId: null };
    const webPoll = pollId
      ? await webPollLib.getByPollId(pollId)
      : await webPollLib.getLastActivePoll(+user.userId);
    if (webPoll.product === 'pollGroup') {
      throw new BallotError({
        message: 'Forbidden',
        id: 'GET_POLL_SETTINGS_BY_ACCOUNT_NAME',
        statusCode: 403,
      });
    }
    pollId = webPoll.pollId;
    const poll = pollId ? await pollLib.getById(pollId) : {};
    const keywords = pollId ? await keywordLib.getByPollId(pollId) : [];
    const data = pollLib.getViewModel({ poll, webPoll, keywords, viewType: 'dynamic' });

    data.audienceQaEnabled = user.audienceQa;
    data.audienceQaLink = `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}/play/${accountName}/audienceQA`;
    data.isFreeAccount = userLib.isFreeAccount(user);
    if (voterId) {
      data.voteExists = ((await pollVotersLib.getVoteEntry({ voterId, pollId })) || []).length > 0;
    }
    const voteId = !voterId
      ? null
      : await voteLogsLib.insertVoteStartTimeStamp({
          voterId,
          pollId: +pollId,
          accountName: accountName,
        });
    data.voteId = voteId;
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollResultsById = async (req, res) => {
  try {
    const { pollId } = req.params;
    const data = await pollLib.getResultsById(+pollId);
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollSettings = async (req, res) => {
  try {
    const { pollId } = req.params;
    const data = await pollLib.getSettingsById(+pollId);
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollFeatures = async (req, res) => {
  try {
    const { pollId } = req.params;
    const data = await pollLib.getFeaturesById(+pollId);
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const updateStartTimeStamp = async (req, res) => {
  try {
    const { pollId, voterId } = req.params;
    const { accountName } = req.body;
    const data = await voteLogsLib.insertVoteStartTimeStamp({
      voterId,
      pollId: +pollId,
      accountName,
    });
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getStreamingPollByAccountName = async (req, res) => {
  try {
    const { accountName, duration } = req.params;
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_STREAMING_POLL_BY_ACCOUNT_NAME',
        statusCode: 404,
      });
    }
    const streamingDuration = duration * 1000;
    res.send(
      response.success(
        await webPollLib.getStreamingPoll({
          userId: +user.userId,
          streamingDuration,
        }),
      ),
    );
  } catch (e) {
    res.send(response.failure(e));
  }
};
