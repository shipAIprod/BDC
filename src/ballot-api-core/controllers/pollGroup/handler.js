import BallotError from '../../../lib/errors/BallotError';
import errorHandler  from '../../lib/errorHandler';
import * as response from '../../lib/response';
import * as voteLogsLib from '../../lib/voteLogs';
import * as pollGroupLib from '../../lib/pollGroup';
import * as pollLib from '../../lib/poll';
import * as webPollLib from '../../lib/webPoll';
import * as keywordLib from '../../lib/keywords';
import * as pollVotersLib from '../../lib/pollVoters';
import * as userLib from '../../lib/user';
import * as voterPointsLib from '../../lib/voterPoints';

// Helper function to get account name from path
const getAccountName = (path) => {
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

export const getUserVotingHistory = async (req, res) => {
  try {
    const { pollGroupId } = req.params;
    const voterId = req.user.id;

    const voterHistory = await voterPointsLib.getUserVotingHistory(voterId, pollGroupId);
    res.send(response.success(voterHistory));
  } catch (err) {
    console.error(err);
    res.send(response.failure(err));
  }
};

export const getPollGroupSettings = async (req, res) => {
  try {
    const { pollGroupId } = req.params;

    const {
      pollIds,
      groupArticles,
      groupResults,
      label,
      brandingName,
      brandingImage,
      brandingLink,
      badgeImage,
      timingContext,
      userId,
      showCongrats,
      leaderboardEnabled,
      scoring,
      authenticationMethods,
    } = await pollGroupLib.getPollGroupById(pollGroupId);

    return res.send({
      pollIds,
      groupArticles,
      groupResults,
      label,
      brandingName,
      brandingImage,
      brandingLink,
      badgeImage,
      timingContext,
      userId,
      showCongrats,
      leaderboardEnabled,
      scoring,
      authenticationMethods,
    });
  } catch (e) {
    await errorHandler(e);
    console.error('Error:', e);
    return { error: e.message };
  }
};

export const getActivePollGroupSettings = async (req, res) => {
  try {
    const { accountName } = req.params;

    if (!accountName) {
      throw new BallotError({
        message: 'Missing Parameters',
        id: 'ACCOUNT_NAME',
        statusCode: 400,
      });
    }
    const { gamingPollGroups = [] } = await userLib.getByAccountName(accountName);
    res.send(
      response.success(
        await Promise.all(
          gamingPollGroups.map(async (id) => {
            const {
              pollIds,
              groupArticles,
              groupResults,
              label,
              brandingName,
              badgeImage,
              timingContext,
              showCongrats,
              authenticationMethods,
            } = await pollGroupLib.getPollGroupById(id);
            return {
              pollGroupId: id,
              pollIds,
              groupArticles,
              groupResults,
              label,
              brandingName,
              badgeImage,
              timingContext,
              showCongrats,
              authenticationMethods,
            };
          }),
        ),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getPollSettingsByAccountName = async (event, res) => {
  try {
    console.log('getPollSettingsByAccountName: START');
    const {
      query: { voterId },
    } = event;
    const accountName = getAccountName(event.params);
    console.log('getPollSettingsByAccountName: accountName:', accountName);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_POLL_SETTINGS_BY_ACCOUNT_NAME',
        statusCode: 404,
      });
    }
    let { pollId } = (await pollLib.getActivePollByUserIdFromPoll(+user.userId)) || (await pollLib.getActivePollIdByUserId(+user.userId)) || { pollId: null };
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
    data.brandingName = poll.brandingName;
    data.brandingImage = poll.brandingImage;
    data.brandingLink = poll.brandingLink;
    data.audienceQaEnabled = user.audienceQa;
    data.audienceQaLink = `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}/play/${accountName}/audienceQA`;
    data.isFreeAccount = userLib.isFreeAccount(user);
    console.log('getPollSettingsByAccountName: voterId:', voterId);
    console.log('getPollSettingsByAccountName: typeof voterId:', typeof voterId);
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
    console.log('POST getPollSettingsByAccountName: voteId:', voteId);
    res.send(response.success(data));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};
