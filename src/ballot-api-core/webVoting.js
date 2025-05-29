import { publishToSNS } from './publishToSNS';
import js2xmlparser from 'js2xmlparser';
import { publishToSNSPromise } from './utils';
import BallotError from './lib/BallotError';
import * as recaptchaLib from './lib/recaptcha';
import * as featureLib from './lib/feature';
import * as webPollLib from './lib/webPoll';
import * as pollVoterLib from './lib/pollVoters';
import * as feedbackLib from './lib/feedback';
import * as userLib from './lib/user';
import errorHandler from './lib/errorHandler';
import * as response from './lib/response';
import ActivePollId from '../models/active_poll_id';
import WebPoll from '../models/web_poll';
import AnalyticsOptionSource from '../models/analytics_option_source';
import User from '../models/user';

let outputType = 'xml';

async function getActivePollByUserId(userId, callback) {
  try {
    const activePoll = await ActivePollId.findOne({
      where: { userId },
    });
    callback(activePoll ? activePoll.get({ plain: true }) : null);
  } catch (err) {
    callback(null);
  }
}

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
  console.log('Received event', event);
  const { pollId, voterId, accountName } = event.body;
  const user = accountName ? await userLib.getByAccountName(accountName) : null;

  const canVote = await isVoteAllowed({ pollId, voterId, userId: (user || {}).userId });
  res.send(response.success({ canVote }));
};

export const receiveWebVote = async (event, res) => {
  console.log('-----receiveWebVote-----: ' + JSON.stringify(event.body));
  const {
    body: { pollId: _pollId, id: optionId, userCookie, count, recaptchaToken },
    headers: { service },
  } = event;

  const pollId = _pollId && Number(_pollId);
  if (service === 'ping') {
    res.send(response.success());
  }
  try {
    const voteAllowed = await isVoteAllowed({ pollId, voterId: userCookie });

    if (!voteAllowed) {
      throw new BallotError({
        message: 'Already voted',
        id: 'VOTE_NOT_ALLOWED',
        statusCode: 403,
      });
    }

    if (
      isNaN(pollId) ||
      !optionId ||
      isNaN(Number(optionId)) ||
      !userCookie ||
      !userCookie.trim().length
    ) {
      throw new BallotError({
        message: 'Unable to find poll.',
        id: 'RECEIVE_WEB_VOTE',
        statusCode: 400,
      });
    }

    const voteRequest = {
      pollId,
      userCookie,
      count: count || 1,
      optionId: +optionId,
      source: 'WEB',
      type: ['Vote'],
      dateTime: new Date().toUTCString(),
    };
    const poll = await webPollLib.getByPollId(pollId);
    if (!poll) {
      throw new BallotError({
        message: 'There is no poll with this ID',
        id: 'RECEIVE_WEB_VOTE',
        statusCode: 404,
      });
    }

    voteRequest.userId = poll.userId;
    voteRequest.voterId = voteRequest.userCookie;

    const { captchaEnabled } = await featureLib.getByUserId(+voteRequest.userId);
    captchaEnabled && (await recaptchaLib.checkVoteRecaptchaToken(recaptchaToken));

    await publishToSNSPromise(voteRequest, poll);
    res.send(response.success({ message: 'Vote received successfully' }));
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

export const receiveWebVoteCustomerUrl = function (event, context, callback, res) {
  outputType = event.query.output ? event.query.output : outputType;
  const token = event.query.token;
  const email = event.query.email;
  const pollId = event.query.pollId && Number(event.query.pollId);
  const optionId = event.query.optionId && Number(event.query.optionId);

  if (!token) {
    callback(null, constructResponse(320, 'Token is required!'));
    res.send(
      response.failure({
        status: 400,
        message: 'Token is required!',
      }),
    );
  }
  if (!email) {
    callback(null, constructResponse(321, 'E_mail is required!'));
    res.send(
      response.failure({
        status: 400,
        message: 'E_mail is required!',
      }),
    );
  }

  if (!optionId) {
    callback(null, constructResponse(402, 'Vote value is required!'));
    res.send(
      response.failure({
        status: 400,
        message: 'Vote value is required!',
      }),
    );
  }
  checkTokenAuthentication(token, email, (data) => {
    if (!data) {
      callback(null, constructResponse(325, 'No user matched!'));
      res.send(
        response.failure({
          status: 400,
          message: 'No user matched!',
        }),
      );
    }
    let voteRequest = {
      optionId,
      source: 'WEB',
      type: ['Vote'],
      userId: data.userId,
    };

    if (pollId) {
      checkPollOwner(data.userId, pollId, (err) => {
        if (err) {
          callback(null, constructResponse(400, 'Not authorized to access this poll!'));
          res.send(
            response.failure({
              status: 400,
              message: 'Not authorized to access this poll!',
            }),
          );
        }
        doPublishing(pollId);
      });
    } else {
      getActivePollByUserId(data.userId, (data) => {
        if (!data) {
          callback(null, constructResponse(401, 'There is no active poll for this account!'));
          res.send(
            response.failure({
              status: 401,
              message: 'There is no active poll for this account!',
            }),
          );
        }
        doPublishing(data.pollId);
      });
    }

    function doPublishing(pollId) {
      checkPollOption(pollId, optionId, (err) => {
        if (err) {
          callback(null, constructResponse(403, 'Invalid vote value!'));
          res.send(
            response.failure({
              status: 403,
              message: 'Invalid vote value!',
            }),
          );
        }
        voteRequest.pollId = pollId;
        publishToSNS(voteRequest, null, function (err) {
          if (err) {
            callback(null, constructResponse(200, 'Voter has hit limit'));
            res.send(
              response.success({
                status: 400,
                message: 'Voter has hit limit',
              }),
            );
          }
          callback(null, constructResponse(200, 'Vote has been submitted successfully'));
          res.send(
            response.success({
              status: 200,
              message: 'Vote has been submitted successfully',
            }),
          );
        });
      });
    }
  });
};

function constructResponse(code, message) {
  let output;
  let header;
  if (outputType === 'xml') {
    output = js2xmlparser.parse('Response', {
      code,
      message,
    });
    header = { 'Content-Type': 'application/xml' };
  } else {
    output = JSON.stringify({ response: { code, message } });
    header = { 'Content-Type': 'application/json' };
  }
  const response = {
    headers: header,
    body: output,
  };
  return response;
}
