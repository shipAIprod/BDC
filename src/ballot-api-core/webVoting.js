const publishToSNS = require('./publishToSNS');
const js2xmlparser = require('js2xmlparser');
const Utils = require('./utils');
const BallotError = require('./lib/BallotError');
const recaptchaLib = require('./lib/recaptcha');
const featureLib = require('./lib/feature');
const webPollLib = require('./lib/webPoll');
const pollVoterLib = require('./lib/pollVoters');
const feedbackLib = require('./lib/feedback');
const userLib = require('./lib/user');
const errorHandler = require('./lib/errorHandler');
const response = require('./lib/response');
const ActivePollId = require('../models/active_poll_id');
const WebPoll = require('../models/web_poll');
const AnalyticsOptionSource = require('../models/analytics_option_source');
const User = require('../models/user');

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

exports.isVoteAllowed = isVoteAllowed;

exports.voteAllowed = async (event, res) => {
  console.log('Received event', event);
  const { pollId, voterId, accountName } = event.body;
  const user = accountName ? await userLib.getByAccountName(accountName) : null;

  const canVote = await isVoteAllowed({ pollId, voterId, userId: (user || {}).userId });
  return res.json(response.success({ canVote }));
};

exports.receiveWebVote = async (event, res) => {
  console.log('-----receiveWebVote-----: ' + JSON.stringify(event.body));
  const {
    body: { pollId: _pollId, id: optionId, userCookie, count, recaptchaToken },
    headers: { service },
  } = event;

  const pollId = _pollId && Number(_pollId);
  if (service === 'ping') {
    return res.json(response.success());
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

    await Utils.publishToSNSPromise(voteRequest, poll);
    return res.json(response.success({ message: 'Vote received successfully' }));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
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

exports.receiveWebVoteCustomerUrl = function (event, context, callback, res) {
  outputType = event.query.output ? event.query.output : outputType;
  const token = event.query.token;
  const email = event.query.email;
  const pollId = event.query.pollId && Number(event.query.pollId);
  const optionId = event.query.optionId && Number(event.query.optionId);

  if (!token) {
    callback(null, constructResponse(320, 'Token is required!'));
    return res.json(
      response.failure({
        status: 400,
        message: 'Token is required!',
      }),
    );
  }
  if (!email) {
    callback(null, constructResponse(321, 'E_mail is required!'));
    return res.json(
      response.failure({
        status: 400,
        message: 'E_mail is required!',
      }),
    );
  }

  if (!optionId) {
    callback(null, constructResponse(402, 'Vote value is required!'));
    return res.json(
      response.failure({
        status: 400,
        message: 'Vote value is required!',
      }),
    );
  }
  checkTokenAuthentication(token, email, (data) => {
    if (!data) {
      callback(null, constructResponse(325, 'No user matched!'));
      return res.json(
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
          return res.json(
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
          return res.json(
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
          return res.json(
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
            return res.json(
              response.success({
                status: 400,
                message: 'Voter has hit limit',
              }),
            );
          }
          callback(null, constructResponse(200, 'Vote has been submitted successfully'));
          return res.json(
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
