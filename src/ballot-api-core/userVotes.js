const webPollLib = require('./lib/webPoll');
const BallotError = require('./lib/BallotError');
const voterLib = require('./lib/voter');
const voteLogsLib = require('./lib/voteLogs');
const pollGroupLib = require('./lib/pollGroup');
const voterPointsLib = require('./lib/voterPoints');
const pointsLib = require('./lib/points');
const userLib = require('./lib/user');

const errorHandler = require('./lib/errorHandler');
const Utils = require('./utils');

const createResponse = (statusCode, payload) => ({
  statusCode,
  headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Credentials': true
  },
  body: JSON.stringify(payload),
});

exports.votedPolls = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: {
          principalId: voterId
        }
      }
    } = event;
    return res.json(createResponse(200, {
      data: await voteLogsLib.getPollsByVoterId(voterId)
    }));
  } catch (e) {
    await errorHandler(e);
    return res.json(createResponse(400, {
      error: e.code || 'Failed to get polls'
    }));
  }
};

exports.registerVote = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: {
          principalId: _voterId
        }
      },
      pathParameters: {
        voteId
      }
    } = event;
    let {
      pollId,
      weight,
      id: optionId,
      answer,
      userCookie,
    } = JSON.parse(event.body);
    const voterId = _voterId && _voterId !== '0' ? _voterId : userCookie;
    console.log('registerVote', voterId, voteId, pollId, optionId, event);
    pollId = +pollId;
    weight = +weight || 1;
    optionId = +optionId;

    if (isNaN(pollId) || (isNaN(optionId) && !answer)) {
      throw new BallotError({
        message: 'Missing inputs',
        id: 'REGISTER_VOTE',
        statusCode: 400
      });
    }

    const voteLog = await voteLogsLib.getLogEntry({
      voterId,
      voteId
    });

    console.log(`Voter ID: [${voterId}]. Vote ID: [${voteId}]. Vote LOG: [${JSON.stringify(voteLog)}]`);

    if (!voteLog) {
      throw new BallotError({
        message: 'Invalid vote',
        id: 'REGISTER_VOTE',
        statusCode: 400
      });
    }
    const poll = await Utils.getWebPollByPollId(pollId);
    if (!poll) {
      throw new BallotError({
        message: 'Unknown poll',
        id: 'REGISTER_VOTE',
        statusCode: 400
      });
    }

    if (voteLog.pollId !== pollId) {
      throw new BallotError({
        message: 'Invalid vote',
        id: 'REGISTER_VOTE',
        statusCode: 400
      });
    }

    const votes = (await voteLogsLib.getUserVotesByPollId({
      voterId,
      pollId: +pollId
    })).filter((log) => log.optionId);

    const pollGroups = await pollGroupLib.getPollGroupsByUserId(poll.userId);
    const pollGroupSettingsByPollId = pollGroups.reduce((res, pollGroup) => {
      pollGroup.pollIds.forEach((pollId) => {
        res[pollId] = {
          gamingScoringAlgorithm: pollGroup.scoring || 'none',
          leaderboardEnabled: !!pollGroup.leaderboardEnabled,
        };
      });

      return res;
    }, {});

    const { gamingScoringAlgorithm } = pollGroupSettingsByPollId[pollId] || { gamingScoringAlgorithm: 'none' };

    const {
      accountName,
      gamingPollGroups = [],
    } = await userLib.getById(poll.userId);

    if ((votes || []).length && gamingScoringAlgorithm !== 'none' && !poll.multiSelect) {
      throw new BallotError({
        message: 'Already voted',
        id: 'REGISTER_VOTE',
        statusCode: 400
      });
    }

    const maxPoints = gamingScoringAlgorithm === 'none' ? 0 : await pointsLib.getMaxPoints({
      pollId,
      optionId,
      answer
    });

    let pollGroupId;
    // verify pollId belongs to an active pollGroup, and get it's specific settings
    if ((gamingPollGroups || []).length) {
      for (const groupId of gamingPollGroups) {
        const { pollIds } = await pollGroupLib.getPollGroupById(groupId);
        const isPollFound = pollIds.includes(pollId);
        if (isPollFound) {
          pollGroupId = groupId;
          break;
        }
      }
    }
    // if (!found) {
    //   throw new BallotError({
    //     message: 'Voting not allowed',
    //     id: 'REGISTER_VOTE',
    //     statusCode: 403
    //   });
    // }

    const endTimeStamp = new Date().getTime();
    const earnedPoints = !maxPoints
      ? 0 :
      gamingScoringAlgorithm === 'points'
        ? maxPoints
        : pointsLib.getEarnedPoints({
            points: +maxPoints,
            startTimestamp: voteLog.startTimestamp,
            endTimestamp: endTimeStamp,
            timeLimit: poll.timeLimit
          });

    await voteLogsLib.log({
      voterId,
      voteId,
      optionId,
      answer,
      weight,
      endTimeStamp,
      points: earnedPoints
    });

    const {
      questions: [{ text: question, options }],
      correctAnswerText,
      correctOptionId
    } = poll;

    /** @type {import('./lib/voterPoints').VoteHistory} */
    const voteInfo = {
      answer: answer || options.find((o) => o.id === optionId).text,
      correctAnswer:
        correctAnswerText
        || (correctOptionId ? options.find((o) => o.id === correctOptionId).text : null),
      isCorrect: earnedPoints > 0,
      points: earnedPoints || 0,
      pollGroupId,
      question,
      time: endTimeStamp - voteLog.startTimestamp,
      timestamp: Date.now(),
      voteId,
    };

    // save voter points only for poll groups
    if (pollGroupId) {
      await voterPointsLib.saveVoterPoints({
        voterId,
        accountName,
      }, voteInfo);
    }
    const response = {
      correct: earnedPoints > 0
    };
    if (poll.showCorrectOption) {
      response.answer = {
        optionId: poll.correctOptionId,
        text: poll.correctAnswerText
      };
    }
    return res.json(createResponse(200, response));
  } catch (e) {
    await errorHandler(e);
    return res.json(createResponse(400, {
      error: e.message || 'Unable to record vote'
    }));
  }
};

// @todo: unmaintained?
exports.getPollLeaderboard = async (event) => {
  const {
    usersOnly
  } = event.query;
  try {
    let data = [];
    const limit = 10;
    const { pollId } = event.path;
    if (!pollId || isNaN(Number(pollId))) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_POLL_LEADERBOARD',
        statusCode: 400
      });
    }
    const poll =  await webPollLib.getByPollId(+pollId);
    if (!poll) return usersOnly ? [] : {};
    const {
      correctOptionPoints,
      questions: [{
        text: questionText
      }]
    } = poll;
    if (!correctOptionPoints) return usersOnly ? [] : {};
    const list = await voteLogsLib.getTopVotesForPoll({ pollId, limit });
    if (list.length) {
      const users = await voterLib.getVotersByIds(list);
      list.forEach((item) => {
        Object.assign(item, users.find((user) => user.userId === item.voterId));
      });
      data = list.map((item) => ({
        name: item.name,
        email: item.email,
        points: item.points
      }));
    }
    if (usersOnly) {
      return data;
    } else {
      return {
        question: questionText,
        users: data
      };
    }
  } catch (e) {
    console.log('e', e);
    await errorHandler(e);
    return usersOnly ? [] : {};
  }
};

