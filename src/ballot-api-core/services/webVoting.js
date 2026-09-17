import { publishToSNS } from './publishToSNS';
import BallotError from '../lib/BallotError';
import * as recaptchaLib from '../lib/recaptcha';
import * as featureLib from '../lib/feature';
import * as webPollLib from '../lib/webPoll';
import PollSetting from '../../models/poll_settings';
import { isRankingCountSatisfied } from '../../lib/poll/restrictedRanking';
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
  const isQAPoll = poll.poll ? poll.poll.type === 'qa' : poll.type === 'qa';
  const totalVotes =
    isQAPoll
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
  const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  console.log(`[${requestId}] -----receiveWebVote----- START: ${JSON.stringify(event.body)}`);
  const {
    body: { pollId: _pollId, id: optionId, options: rankingOptions, userCookie, count, recaptchaToken },
    headers: { service },
  } = event;

  const pollId = _pollId && Number(_pollId);

  if (service === 'ping') {
    console.log(`[${requestId}] Ping request - returning immediately`);
    res.send(response.success());
    return;
  }

  // Quick synchronous validation - fail fast for invalid requests
  const pollIdInvalid = isNaN(pollId);
  const userCookieInvalid = !userCookie || !userCookie.trim().length;

  if (pollIdInvalid || userCookieInvalid) {
    console.error(`[${requestId}] VALIDATION FAILED - pollId: ${pollId}, userCookie: ${userCookie}, pollIdInvalid: ${pollIdInvalid}, userCookieInvalid: ${userCookieInvalid}`);
    res.status(400).send(response.failure({
      message: 'Invalid vote data.',
      id: 'RECEIVE_WEB_VOTE',
      statusCode: 400,
    }));
    return;
  }

  console.log(`[${requestId}] Sending 202 response`);
  res.status(202).send(response.success({
    message: 'Vote received, processing...',
    requestId
  }));

  const responseTime = Date.now() - startTime;
  console.log(`[${requestId}] Response sent in ${responseTime}ms - processing asynchronously`);

  // Process vote asynchronously (fire and forget)
  // Don't await - let it run in background
  processVoteAsync({
    requestId,
    pollId,
    optionId,
    rankingOptions,
    userCookie,
    count,
    recaptchaToken
  }).catch((err) => {
    console.error(`[${requestId}] Error processing vote asynchronously:`, err);
    console.error(`[${requestId}] Error details:`, {
      message: err.message,
      stack: err.stack,
      name: err.name,
      code: err.code
    });
    console.error(`[${requestId}] Vote data that failed:`, JSON.stringify({
      pollId,
      optionId,
      rankingOptions,
      userCookie,
      count
    }));
  });
};

/**
 * Process vote asynchronously - all heavy operations happen here
 * This runs in the background after HTTP response is sent
 */
async function processVoteAsync({ requestId, pollId, optionId, rankingOptions, userCookie, count, recaptchaToken }) {
  const processStartTime = Date.now();

  try {
    console.log(`[${requestId}] Starting async vote processing for pollId: ${pollId}`);

    const voteAllowed = await isVoteAllowed({ pollId, voterId: userCookie });
    if (!voteAllowed) {
      console.warn(`[${requestId}] Vote not allowed - pollId: ${pollId}, voterId: ${userCookie}`);
      return; // Silently fail - user already got 202 response
    }

    // Get poll data (database query)
    const poll = await webPollLib.getByPollId(pollId);
    if (!poll) {
      console.warn(`[${requestId}] Poll not found: ${pollId}`);
      return; // Silently fail - user already got 202 response
    }

    // Check if this is a ranking poll
    const isRankingPoll = poll.poll ? poll.poll.type === 'ranking' : poll.type === 'ranking';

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
      const optionCount = (
        poll.questions
        && poll.questions[0]
        && Array.isArray(poll.questions[0].options)
      )
        ? poll.questions[0].options.length
        : 0;

      let restrictedValidationEnabled = false;
      let restrictedValidationCount = null;
      try {
        const settings = await PollSetting.findOne({ where: { pollId } });
        if (settings) {
          restrictedValidationEnabled = !!settings.restrictedValidationEnabled;
          restrictedValidationCount = settings.restrictedValidationCount;
        }
      } catch (settingsErr) {
        console.warn(`[${requestId}] Could not load ranking restriction settings:`, settingsErr.message);
      }

      const rankingOptionsInvalid = !isRankingCountSatisfied({
        rankedCount: Array.isArray(rankingOptions) ? rankingOptions.length : 0,
        restrictedValidationEnabled,
        restrictedValidationCount,
        optionCount,
      });

      // Validate ranking poll vote
      if (rankingOptionsInvalid) {
        console.warn(`[${requestId}] Invalid ranking poll vote data`);
        return;
      }

      // Validate ranking options structure
      for (const option of rankingOptions) {
        if (!option.optionId || !option.order ||
            isNaN(Number(option.optionId)) ||
            isNaN(Number(option.order)))
        {
          console.warn(`[${requestId}] Invalid ranking option structure`);
          return;
        }
      }

      voteRequest.rankingData = rankingOptions;

      // message = 'Ranking vote received successfully';
    } else {
      const optionIdInvalid = !optionId ||isNaN(Number(optionId));
      // Handle regular poll vote
      if (optionIdInvalid) {
        console.warn(`[${requestId}] Invalid optionId: ${optionId}`);
        return;
      }

      voteRequest.optionId = +optionId;
    }

    const { captchaEnabled } = await featureLib.getByUserId(+voteRequest.userId);
    captchaEnabled && (await recaptchaLib.checkVoteRecaptchaToken(recaptchaToken));

    // Publish to SNS / process vote - this is a heavy operation
    await publishToSNS(voteRequest, poll, {isRankingPoll});
    const processTime = Date.now() - processStartTime;
    console.log(`[${requestId}] Vote processed successfully in ${processTime}ms`);

    // Add summary for tracking
    console.log(`[${requestId}] VOTE_SUCCESS_SUMMARY: pollId=${pollId}, optionId=${optionId || 'ranking'}, voterId=${userCookie}, time=${processTime}ms`);
  } catch (err) {
    const processTime = Date.now() - processStartTime;
    console.error(`[${requestId}] ERROR in async vote processing (${processTime}ms):`, err);
    console.error(`[${requestId}] Error stack:`, err.stack);

    // Check if it's a connection pool error
    if (err.message && (
        err.message.includes('timeout') ||
        err.message.includes('pool') ||
        err.message.includes('connection')
    )) {
      console.error(`[${requestId}] DATABASE CONNECTION POOL ERROR - This is likely the bottleneck!`);
    }
    // Re-throw to be caught by caller's catch block
    throw err;
  }
}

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
