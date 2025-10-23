import { publishToSNS } from './publishToSNS';
import BallotError from '../lib/BallotError';
import * as recaptchaLib from '../lib/recaptcha';
import * as featureLib from '../lib/feature';
import * as webPollLib from '../lib/webPoll';
import * as pollVoterLib from '../lib/pollVoters';
import * as feedbackLib from '../lib/feedback';
import * as userLib from '../lib/user';
import errorHandler from '../lib/errorHandler';
import * as response from '../lib/response';
import WebPoll from '../../models/web_poll';
import AnalyticsOptionSource from '../../models/analytics_option_source';
import User from '../../models/user';
import { activePollIdByUserId } from '../../lib/poll/get';

let outputType = 'xml';

async function checkPollOwner(userId, pollId, callback) {
  try {
    const poll = await WebPoll.findOne({
      where: { pollId },
    });
    if (!poll) {
      return callback(true);
    }
    callback(poll.userId !== userId);
  } catch (err) {
    callback(true);
  }
}

const isVoteAllowed = async ({ pollId, voterId, userId = null }) => {
  const poll = await webPollLib.getByPollId(pollId);
  if (!poll) {
    throw new BallotError({
      message: 'Poll not found',
      id: 'NOT_FOUND',
      statusCode: 404,
    });
  }

  const totalVotes =
    poll.type === 'qa'
      ? await feedbackLib.getVoterAnswersCount({ voterId, userId, pollId })
      : await pollVoterLib.getPollVotesCount({ pollId, voterId, source: 'WEB' });

  return poll.generalLimit === -1 || totalVotes < poll.generalLimit;
};

export { isVoteAllowed };

export const voteAllowed = async (event, res) => {
  const { pollId, voterId, accountName } = event.body;
  const user = accountName ? await userLib.getByAccountName(accountName) : null;

  const canVote = await isVoteAllowed({ pollId, voterId, userId: (user || {}).userId });
  res.send(response.success({ canVote }));
};

export const receiveWebVote = async (event, res) => {
  console.log('-----receiveWebVote-----: ' + JSON.stringify(event.body));
  const {
    body: { pollId: _pollId, id: optionId, options: rankingOptions, userCookie, count, recaptchaToken },
    headers: { service },
  } = event;

  const pollId = _pollId && Number(_pollId);

  console.log('pollId:', pollId);

  if (service === 'ping') {
    res.send(response.success());
  }
  try {
    const voteAllowed = await isVoteAllowed({ pollId, voterId: userCookie });
    console.log('voteAllowed:', voteAllowed);
    if (!voteAllowed) {
      throw new BallotError({
        message: 'Already voted',
        id: 'VOTE_NOT_ALLOWED',
        statusCode: 403,
      });
    }

    // TODO: again getting poll from database???
    const poll = await webPollLib.getByPollId(pollId);
    console.log('poll:', poll);
    if (!poll) {
      throw new BallotError({
        message: 'There is no poll with this ID',
        id: 'RECEIVE_WEB_VOTE',
        statusCode: 404,
      });
    }

    // Check if this is a ranking poll
    const isRankingPoll = poll.poll ? poll.poll.type === 'ranking' : poll.type === 'ranking';
    const userCookieInvalid = !userCookie || !userCookie.trim().length;
    const pollIdInvalid = isNaN(pollId);
    let message = '';

    console.log('userCookieInvalid:', userCookieInvalid);
    console.log('pollIdInvalid:', pollIdInvalid);
    console.log('isRankingPoll:', isRankingPoll);
    console.log('DEBUG: Ranking poll vote received for pollId:', pollId);

    const voteRequest = {
      pollId,
      userCookie,
      count: count || 1,
      source: 'WEB',
      type: ['Vote'],
      dateTime: new Date().toUTCString(),
      userId: poll.userId,
      voterId: userCookie,
    };

    if (isRankingPoll) {
      console.log('DEBUG: Processing ranking poll vote with options:', rankingOptions);
      const rankingOptionsInvalid = !rankingOptions || !Array.isArray(rankingOptions) || rankingOptions.length < 2;
      console.log('rankingOptionsInvalid:', rankingOptionsInvalid);
      // Validate ranking poll vote
      if (pollIdInvalid || rankingOptionsInvalid || userCookieInvalid) {
        throw new BallotError({
          message: 'Invalid ranking poll vote data.',
          id: 'RECEIVE_WEB_VOTE',
          statusCode: 400,
        });
      }

      // Validate ranking options structure
      for (const option of rankingOptions) {
        if (!option.optionId || !option.order ||
            isNaN(Number(option.optionId)) ||
            isNaN(Number(option.order))) {
          throw new BallotError({
            message: 'Invalid ranking option structure.',
            id: 'RECEIVE_WEB_VOTE',
            statusCode: 400,
          });
        }
      }

      voteRequest.rankingData = rankingOptions;

      message = 'Ranking vote received successfully';
    } else {
      const optionIdInvalid = !optionId ||isNaN(Number(optionId));
      console.log('optionIdInvalid:', optionIdInvalid);
      // Handle regular poll vote
      if (pollIdInvalid || optionIdInvalid || userCookieInvalid) {
        throw new BallotError({
          message: 'Unable to find poll.',
          id: 'RECEIVE_WEB_VOTE',
          statusCode: 400,
        });
      }

      voteRequest.optionId = +optionId;

      message = 'Vote received successfully';
    }

    const { captchaEnabled } = await featureLib.getByUserId(+voteRequest.userId);
    captchaEnabled && (await recaptchaLib.checkVoteRecaptchaToken(recaptchaToken));

    console.log('gonna publishToSNS with isRankingPoll:', isRankingPoll);
    await publishToSNS(voteRequest, poll, {isRankingPoll});
    res.send(response.success({ message }));

  } catch (e) {
    await errorHandler(e);
    res.send(response.failure(e));
  }
};

async function checkTokenAuthentication(token, email, callback) {
  try {
    const user = await User.findOne({
      where: { email },
    });
    if (!user || user.token !== token) {
      typeof callback === 'function' && callback(null);
    } else {
      typeof callback === 'function' && callback(user.get({ plain: true }));
    }
  } catch (err) {
    typeof callback === 'function' && callback(null);
  }
}

async function checkPollOption(pollId, optionId, cb) {
  try {
    const analyticsOption = await AnalyticsOptionSource.findOne({
      where: { pollId },
    });
    if (!analyticsOption) {
      cb(true);
      return;
    }
    const webData = analyticsOption.get('WEB');
    if (!webData || typeof webData !== 'object') {
      cb(true);
      return;
    }
    cb(!(`id${optionId}` in webData));
  } catch (err) {
    cb(true);
  }
}

export const receiveWebVoteCustomerUrl = async function (req, res) {
  outputType = req.query.output ? req.query.output : outputType;
  const token = req.query.token;
  const email = req.query.email;
  const pollId = req.query.pollId && Number(req.query.pollId);
  const optionId = req.query.optionId && Number(req.query.optionId);

  if (!token) {
    res.send(
      response.failure({
        status: 400,
        message: 'Token is required!',
      }),
    );
    return;
  }
  if (!email) {
    res.send(
      response.failure({
        status: 400,
        message: 'E_mail is required!',
      }),
    );
    return;
  }

  if (!optionId) {
    res.send(
      response.failure({
        status: 400,
        message: 'Vote value is required!',
      }),
    );
    return;
  }
  checkTokenAuthentication(token, email, (data) => {
    if (!data) {
      res.send(
        response.failure({
          status: 400,
          message: 'No user matched!',
        }),
      );
      return;
    }
    let voteRequest = {
      optionId,
      source: 'WEB',
      type: ['Vote'],
      userId: data.userId,
    };

    function doPublishing(pollId) {
      checkPollOption(pollId, optionId, async (err) => {
        if (err) {
          res.send(
            response.failure({
              status: 403,
              message: 'Invalid vote value!',
            }),
          );
          return;
        }
        voteRequest.pollId = pollId;
        try {
          await publishToSNS(voteRequest, null);
          res.send(
            response.success({
              status: 200,
              message: 'Vote has been submitted successfully',
            }),
          );
        } catch (err) {
          res.send(
            response.success({
              status: 400,
              message: 'Voter has hit limit',
            }),
          );
        }
      });
    }

    if (pollId) {
      checkPollOwner(data.userId, pollId, (err) => {
        if (err) {
          res.send(
            response.failure({
              status: 400,
              message: 'Not authorized to access this poll!',
            }),
          );
          return;
        }
        doPublishing(pollId);
      });
    } else {
      data = activePollIdByUserId(data.userId);
      if (!data) {
        res.send(
          response.failure({
            status: 401,
            message: 'There is no active poll for this account!',
          }),
        );
        return;
      }
      doPublishing(data.pollId);
    }
  });
};
