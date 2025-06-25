import { get } from 'lodash';
import User from '../models/user';
import sendGridHelper from 'sendgrid';
import { publishToSNS } from './services/publishToSNS';
import BallotError from './lib/BallotError';
import errorHandler from './lib/errorHandler';
import * as userLib from './lib/user';
import * as voterLib from './lib/voter';
import * as voterPointsLib from './lib/voterPoints';
import * as voteLogsLib from './lib/voteLogs';
import * as pollGroupLib from './lib/pollGroup';
import * as pollLib from '../lib/poll';
import * as webPollLib from './lib/webPoll';
import * as keywordLib from './lib/keywords';
import * as featureLib from './lib/feature';
import * as userTokenLib from './lib/userToken';
import * as trustedDomainLib from './lib/trustedDomains';
import * as recaptchaLib from './lib/recaptcha';
import * as response from './lib/response';
import * as gamingLib from './lib/gamification';
import * as pollVotersLib from './lib/pollVoters';
import * as gameVoter from './controllers/game/voter';
import sendgrid from 'sendgrid';

const producerModeLink = `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}/on-air/producer`;

const emailData = {
  '75percent': {
    subject: '[WARNING] 75% Of Monthly Digital Joy Responses Used',
    bodyText: `Hello! <br><br>
      75% of your monthly SMS / Web responses available for your current plan have been exhausted.<br>
      In order to continue receiving votes without interruptions, please upgrade your plan as soon as possible.<br>
      <br><br>
      Thank you,<br>
      Digital Joy Polling Team.`,
  },
  '100percent': {
    subject: '[CRITICAL] Monthly Digital Joy Responses Exhausted',
    bodyText:
      `Hello!<br><br>
      You have used up all of your monthly responses available for your current plan. ` +
      `Please upgrade as soon as possible to continue receiving votes.<br>
      Thank you for using Digital Joy.<br>
      <br><br>
      Best Regards,<br>
      Digital Joy Polling Team.`,
  },
};

function updateNotification(userId, type) {
  const notificationObj = {};
  notificationObj[type] = true;

  User.update(
    { notification: notificationObj },
    {
      where: { userId },
    },
  )
    .then(([rowsUpdated, [updatedUser]]) => {
      if (rowsUpdated === 0) {
        console.log('failed to update notification object in user-info');
      } else {
        console.log(null, 'notification object updated');
      }
    })
    .catch((err) => {
      console.log('failed to update notification object in user-info', err);
    });
}

export const sendEmail = function (event, context, callback) {
  let data = JSON.parse(event.Records[0].Sns.Message);
  let emailType = data.emailType;
  let emailTo = data.emailTo;
  let userId = data.userId;

  if (!emailType || !emailData[emailType] || !emailTo) {
    return callback('email type or user email is not defined');
  }
  let fromEmail = new sendGridHelper.Email('support@digitaljoy.media');
  let subject = emailData[emailType].subject;
  let bodyText = emailData[emailType].bodyText;
  let content = new sendGridHelper.Content('text/html', bodyText);
  fromEmail.name = 'Digital Joy Support';
  emailTo = new sendGridHelper.Email(emailTo);
  let mail = new sendGridHelper.Mail(fromEmail, subject, emailTo, content);

  const sg = sendgrid(process.env.SENDGRID_API_KEY);
  let request = sg.emptyRequest({
    method: 'POST',
    path: '/v3/mail/send',
    body: mail.toJSON(),
  });

  sg.API(request, function (error, response) {
    if (error) {
      return callback(error);
    }
    updateNotification(userId, emailType);
    return callback(null, 'mail sent');
  });
};

export const getVoterRank = async (req, res) => {
  try {
    const voterId = req.user.id;
    const { accountName } = req.query;
    const voters = await gameVoter.getAll(accountName, true);
    const voter = voters.find((voter, index) => {
      if (voter.voterId === voterId) {
        voter.rank = index + 1;
        return true;
      }
    });
    res.send(response.success((voter || {}).rank));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getVoterData = async (req, res) => {
  try {
    const voterId = req.user.id;
    console.log('getVoterData', voterId);
    if (!voterId)
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_DATA',
        statusCode: 400,
      });
    const { name, email, picture, accountName } = await voterLib.getVoterById(voterId);
    const voterPoints = await voterPointsLib.getVoterPoints(voterId);
    res.send(
      response.success({
        voterId,
        name,
        email,
        picture,
        points: (voterPoints || { points: 0 }).points,
        accountName,
      }),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserVotes = async (req, res) => {
  try {
    const voterId = req.user.id;
    const pollId = req.query.pollId;
    if (!voterId || !+pollId)
      throw new BallotError({
        message: 'missing parameters',
        id: 'GET_USER_VOTES',
        statusCode: 400,
      });
    res.send(
      response.success(
        await voteLogsLib.getUserVotesByPollId({
          voterId,
          pollId: +pollId,
        }),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserVotesSummary = async (req, res) => {
  try {
    const voterId = req.user.id;
    const { pollGroupId } = req.params;
    const { pageNumber, limit } = req.query;

    if (!pollGroupId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_VOTES_SUMMARY',
        statusCode: 400,
      });
    }

    const pageLimit = !limit || isNaN(+limit) ? 20 : +limit;
    const page = !pageNumber || isNaN(+pageNumber) ? 1 : +pageNumber;

    const votes = await voteLogsLib.getUserVotesSummary({
      voterId,
      pollGroupId,
      limit: pageLimit,
      page,
    });

    res.send(response.success(votes));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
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
            }),
          ),
      }),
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
        }),
      ),
    );
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

export const getUserVotingHistory = async (req, res) => {
  try {
    const voterId = req.user.id;
    const { pollGroupId } = req.params;
    const votes = await voteLogsLib.getUserVotingHistory({ voterId, pollGroupId });
    res.send(response.success(votes));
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
    const accountName = getAccountName(req.params);
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_ACTIVE_POLL_GROUP_SETTINGS',
        statusCode: 404,
      });
    }
    const pollGroup = await pollGroupLib.getActivePollGroupByUserId(+user.userId);
    res.send(response.success(pollGroup));
  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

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

export const getTrustedDomains = async (req, res) => {
  try {
    res.send(response.success(await trustedDomainLib.getAll()));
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
