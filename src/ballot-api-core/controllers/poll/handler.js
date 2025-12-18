import BallotError from '../../../lib/errors/BallotError';
import errorHandler from '../../lib/errorHandler';
import { getAccountName } from '../user/handler';
import { publishToSNS } from '../../services/publishToSNS';
import * as response  from '../../lib/response';
import * as pollLib from '../../lib/poll';
import * as webPollLib from '../../lib/webPoll';
import * as keywordLib from '../../lib/keywords';
import * as pollVotersLib from '../../lib/pollVoters';
import * as voteLogsLib from '../../lib/voteLogs';
import * as userLib from '../../lib/user';
import * as featureLib from '../../lib/feature';


export const processVote = async (req, res) => {
  try {
    const result = await publishToSNS(req.body.data, req.body.poll);
    res.json(result);
  } catch (error) {
    console.error('Error processing vote:', error);
    res.status(500).json({ error: error.message });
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
    const data = await pollLib.getViewModel({ poll, webPoll, keywords, viewType: 'dynamic' });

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
    console.log('Starts /:pollId/results getPollResultsById');
    const { pollId } = req.params;
    if (isNaN(Number(pollId))) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_POLL_RESULTS_BY_ID',
        statusCode: 400,
      });
    }
    console.log('Ends /:pollId/results getPollResultsById');
    const results = await pollLib.getResults(pollId);
    console.log('Ends /:pollId/results getPollResultsById results:', results);
    res.send(response.success(results));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollSettings = async (req, res) => {
  try {
    const { pollId } = req.params;
    const { voterId } = req.query;

    if (isNaN(Number(pollId))) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_POLL_SETTINGS_BY_ID',
        statusCode: 400,
      });
    }
    const webPoll = await webPollLib.getByPollId(pollId);
    if (!webPoll) {
      throw new BallotError({
        message: 'Failed to get poll data',
        id: 'GET_POLL_SETTINGS',
        statusCode: 500,
      });
    }
    // if (webPoll.product === 'pollGroup' && !voterId) {
    //   throw new BallotError({
    //     message: 'Unauthorized',
    //     id: 'GET_POLL_SETTINGS',
    //     statusCode: 401
    //   });
    // }
    /**
     * @todo get stayTuned page for SMS only poll
     */
    const poll = await pollLib.getById(pollId);
    const keywords = await keywordLib.getByPollId(pollId);
    const data = await pollLib.getViewModel({ poll, webPoll, keywords, viewType: 'static' });
    const userInfo = await userLib.getById(webPoll.userId);
    data.isFreeAccount = userLib.isFreeAccount(userInfo);
    const voteId = !voterId
      ? null
      : await voteLogsLib.insertVoteStartTimeStamp({
          voterId,
          pollId: +pollId,
          accountName: userInfo.accountName,
        });
    data.voteId = voteId;
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollFeatures = async (req, res) => {
  try {
    const { pollId } = req.params;
    if (!pollId || isNaN(Number(pollId))) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_POLL_FEATURES',
        statusCode: 400,
      });
    }
    res.send(response.success(await featureLib.getByPollId(+pollId)));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const updateStartTimeStamp = async (req, res) => {
  try {
    const voterId = req.user && req.user.voterId;

    const { voteId } = req.body;
    if (!voteId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'UPDATE_TIME_STAMP',
        statusCode: 400,
      });
    }
    if (!voterId) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'UPDATE_TIME_STAMP',
        statusCode: 401,
      });
    }

    await voteLogsLib.updateVoteStartTimeStamp({
      voterId,
      voteId,
    });
    res.send(response.success({ voterId }));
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
