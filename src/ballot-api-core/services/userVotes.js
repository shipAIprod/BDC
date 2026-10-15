import BallotError from '../lib/BallotError';
import * as voteLogsLib from '../lib/voteLogs';
import * as pollGroupLib from '../lib/pollGroup';
import * as voterPointsLib from '../lib/voterPoints';
import * as pointsLib from '../lib/points';
import * as userLib from '../lib/user';
import * as webPollLib from '../lib/webPoll';
import * as pollLib from '../lib/poll';
import * as voterLib from '../lib/voter';
import * as gameVoter from '../controllers/game/voter';
import {
  buildSummaryFeedbackFields,
  getCorrectAnswerDisplay,
} from '../lib/userVotesSummary';
import moment from 'moment';

import errorHandler from '../lib/errorHandler';
import { getByPollId } from '../lib/webPoll';
import PollOption from '../../models/poll_option';

export const votedPolls = async (req, res) => {
  try {
    const voterId = req.user.id;
    res.json({
      data: await voteLogsLib.getPollsByVoterId(voterId),
    });
  } catch (e) {
    await errorHandler(e);
    res.status(400).json({
      error: e.code || 'Failed to get polls',
    });
  }
};

export const registerVote = async (req, res) => {
  try {
    const _voterId = req.user.id;
    const { voteId } = req.params;
    let { pollId, weight, id: optionId, answer, userCookie, options: rankingOptions } = req.body;
    const voterId = _voterId && _voterId !== '0' ? _voterId : userCookie;
    pollId = +pollId;
    weight = +weight || 1;
    optionId = +optionId;

    if (isNaN(pollId) || (isNaN(optionId) && !answer && !rankingOptions)) {
      throw new BallotError({
        message: 'Missing inputs',
        id: 'REGISTER_VOTE',
        statusCode: 400,
      });
    }

    const voteLog = await voteLogsLib.getLogEntry({
      voterId,
      voteId,
    });

    console.log(
      `Voter ID: [${voterId}]. Vote ID: [${voteId}]. Vote LOG: [${JSON.stringify(
        voteLog
      )}]`
    );

    if (!voteLog) {
      throw new BallotError({
        message: 'Invalid vote',
        id: 'REGISTER_VOTE',
        statusCode: 400,
      });
    }
    const poll = await getByPollId(pollId);
    if (!poll) {
      throw new BallotError({
        message: 'Unknown poll',
        id: 'REGISTER_VOTE',
        statusCode: 400,
      });
    }

    const pollData = await pollLib.getById(pollId);
    const pollType = (poll.poll && poll.poll.type) || (pollData && pollData.type);
    const isRankingPoll = pollType === 'ranking';
    const correctOrder = !!(pollData && pollData.poll_setting && pollData.poll_setting.correctOrder);
    let pollOptions = (poll.questions && poll.questions[0] && poll.questions[0].options) || [];
    const questionId = poll.questions && poll.questions[0] && poll.questions[0].id;
    if (isRankingPoll && questionId) {
      try {
        const rdsOptions = await PollOption.findAll({
          where: { questionId: +questionId },
          raw: true,
        });
        const rankById = (rdsOptions || []).reduce((acc, option) => {
          if (option.correctRank != null) {
            acc[+option.id] = option.correctRank;
          }
          return acc;
        }, {});
        pollOptions = pollOptions.map((option) => ({
          ...option,
          correctRank: option.correctRank != null ? option.correctRank : rankById[+option.id],
        }));
      } catch (e) {
        // Keep DDB options if RDS correctRank cannot be loaded.
      }
    }

    if (voteLog.pollId !== pollId) {
      throw new BallotError({
        message: 'Invalid vote',
        id: 'REGISTER_VOTE',
        statusCode: 400,
      });
    }

    const pollGroups = await pollGroupLib.getPollGroupsByUserId(poll.userId);
    const pollGroupSettingsByPollId = pollGroups.reduce(
      (localValue, pollGroup) => {
        pollGroup.pollIds.forEach((groupPollId) => {
          localValue[groupPollId] = {
            gamingScoringAlgorithm: pollGroup.scoring || 'none',
            leaderboardEnabled: !!pollGroup.leaderboardEnabled,
          };
        });

        return localValue;
      },
      {}
    );

    const pollGroupSettings = pollGroupSettingsByPollId[pollId] || {
      gamingScoringAlgorithm: 'none',
    };
    let { gamingScoringAlgorithm } = pollGroupSettings;

    if (gamingScoringAlgorithm === 'none' && isRankingPoll && correctOrder) {
      const timeLimit = Number(poll.timeLimit);
      const hasTimeLimit = Number.isFinite(timeLimit) && timeLimit > 0 && timeLimit !== -1;
      gamingScoringAlgorithm = hasTimeLimit ? 'pointsAndTiming' : 'points';
    }

    const { accountName, gamingPollGroups = [] } = await userLib.getById(
      poll.userId
    );

    const votes = await voteLogsLib.getUserVotesByPollId({
      voterId,
      pollId: +pollId,
    });

    const hasCompletedVote = (votes || []).some((log) => log.endTimeStamp);

    if (
      hasCompletedVote &&
      gamingScoringAlgorithm !== 'none' &&
      !poll.multiSelect
    ) {
      throw new BallotError({
        message: 'Already voted',
        id: 'REGISTER_VOTE',
        statusCode: 400,
      });
    }

    const maxPoints =
      gamingScoringAlgorithm === 'none'
        ? 0
        : await pointsLib.getMaxPoints({
            pollId,
            optionId,
            answer,
            rankingOptions,
            correctOrder,
            isRankingPoll,
            pollOptions,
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

    const rankingOrderCorrect = isRankingPoll
      && correctOrder
      && pointsLib.isRankingOrderCorrect(pollOptions, rankingOptions);

    const endTimeStamp = moment().valueOf();
    const earnedPoints = !maxPoints
      ? 0
      : gamingScoringAlgorithm === 'points'
      ? maxPoints
      : pointsLib.getEarnedPoints({
          points: +maxPoints,
          startTimestamp: voteLog.startTimeStamp,
          endTimestamp: endTimeStamp,
          timeLimit: poll.timeLimit,
        });

    const rankingVoteAnswer = isRankingPoll
      ? pointsLib.formatRankingVoteAnswer(pollOptions, rankingOptions)
      : null;

    await voteLogsLib.log({
      voterId,
      voteId,
      optionId: isRankingPoll ? null : optionId,
      answer: answer || rankingVoteAnswer,
      weight,
      endTimeStamp,
      points: earnedPoints,
    });

    const {
      questions: [{ text: question, options }],
      correctAnswerText,
      correctOptionId,
    } = poll;

    const startTimestamp = moment(voteLog.startTimeStamp).valueOf();

    const rankingCorrectAnswer = isRankingPoll && correctOrder
      ? pointsLib.getRankingCorrectAnswerText(pollOptions)
      : null;

    /** @type {import('../lib/voterPoints').VoteHistory} */
    const optionFound = options.find((o) => o.id === optionId);
    const finalAnswer = isRankingPoll
      ? rankingVoteAnswer
      : answer || (optionFound ? optionFound.text : null);
    const voteInfo = {
      answer: finalAnswer,
      correctAnswer: rankingCorrectAnswer ||
        correctAnswerText ||
        (correctOptionId
          ? options.find((o) => o.id === correctOptionId).text
          : null),
      isCorrect: isRankingPoll && correctOrder ? rankingOrderCorrect : earnedPoints > 0,
      points: earnedPoints || 0,
      pollGroupId,
      question,
      time: endTimeStamp - startTimestamp,
      timestamp: Date.now(),
      voteId,
    };

    // save voter points only for poll groups
    if (pollGroupId) {
      await voterPointsLib.saveVoterPoints(
        {
          voterId,
          accountName,
        },
        voteInfo
      );
    }
    const responseObj = {
      correct: isRankingPoll && correctOrder ? rankingOrderCorrect : earnedPoints > 0,
      points: earnedPoints || 0,
    };
    if (poll.showCorrectOption) {
      if (isRankingPoll && correctOrder) {
        responseObj.answer = {
          text: rankingCorrectAnswer,
        };
      } else {
        responseObj.answer = {
          optionId: poll.correctOptionId,
          text: poll.correctAnswerText,
        };
      }
    }
    res.json(responseObj);
  } catch (e) {
    await errorHandler(e);
    res.status(400).json({
      error: e.message || 'Unable to record vote',
    });
  }
};

export const userInfoByExternalId = async (req, res) => {
  try {
    const { token } = req.params;
    const user = await userLib.getByExternalToken(token);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'USER_INFO_BY_EXTERNAL_ID',
        statusCode: 404,
      });
    }
    res.json({
      data: user,
    });
  } catch (e) {
    await errorHandler(e);
    res.status(400).json({
      error: e.message || 'Unable to get user info',
    });
  }
};

export const getUserVotesSummary = async (req, res) => {
  try {
    const voterId = req.user.id;
    const { pollGroupId } = req.params;
    if (!voterId || !pollGroupId)
      throw new BallotError({
        message: 'missing parameters',
        id: 'GET_USER_VOTE_SUMMARY',
        statusCode: 400,
      });
    const { accountName } = await voterLib.getVoterById(voterId);
    const { pollIds } = await pollGroupLib.getPollGroupById(pollGroupId);
    const summary = [];
    await Promise.all(
      pollIds.map(async (pollId) => {
        const poll = await webPollLib.getByPollId(+pollId);
        const pollData = await pollLib.getById(+pollId);
        const pollSetting = pollData && pollData.poll_setting ? pollData.poll_setting : {};
        const voteData = await voteLogsLib.getUserLastVoteByPollId({
          voterId: voterId,
          pollId: +pollId,
        });
        if (poll) {
          poll.questions.forEach((question) => {
            let correct = false;
            let answerText = '';
            const isRankingPoll = pollData && pollData.type === 'ranking';
            const pollOptions = question.options || [];
            if (voteData) {
              if (isRankingPoll) {
                answerText = voteData.answer || '';
                if (pollSetting.correctOrder) {
                  correct = pointsLib.isRankingAnswerCorrect(pollOptions, voteData.answer);
                }
              } else if (voteData.optionId) {
                const selectedOption = question.options.find(
                  (x) => x.id === voteData.optionId
                );
                answerText = selectedOption ? selectedOption.text : '';
                if (
                  poll.correctOptionId &&
                  voteData.optionId === poll.correctOptionId
                ) {
                  correct = true;
                }
              } else if (voteData.answer) {
                answerText = voteData.answer;
                if (
                  poll.correctAnswerText &&
                  voteData.answer.toLowerCase() ===
                    poll.correctAnswerText.toLowerCase()
                ) {
                  correct = true;
                }
              }
            }
            const correctAnswerText = isRankingPoll && pollSetting.correctOrder
              ? pointsLib.getRankingCorrectAnswerText(pollOptions)
              : getCorrectAnswerDisplay(poll, question);
            summary.push({
              pollId: pollId,
              questionId: question.id,
              questionText: question.text,
              answerText: answerText,
              correct: correct,
              correctAnswerText,
              correctOptionId: poll.correctOptionId,
              storyLinkImage: poll.storyLinkImage,
              storyLinkText: poll.storyLinkText,
              storyLinkURL: poll.storyLinkURL,
              ...buildSummaryFeedbackFields(pollSetting),
            });
          });
        }
      })
    );
    // Keep all-time position aligned with the All-Time leaderboard endpoint
    // (same source and sorting behavior), including tie ordering.
    const allTimeVoters = await gameVoter.getAll(accountName, true);
    const totalPosition =
      allTimeVoters.findIndex((x) => x.voterId === voterId) + 1;
    const totalParticipants = allTimeVoters.length;
    const allVoters = await voterPointsLib.getVotersRanked(accountName);
    const getPollGroupPoints = (voter) =>
      Number((voter.pollGroupsPoints || {})[pollGroupId]) || 0;
    const quizVoters = allVoters
      .filter((x) =>
        Object.prototype.hasOwnProperty.call(x.pollGroupsPoints || {}, pollGroupId)
      )
      .sort((a, b) => getPollGroupPoints(b) - getPollGroupPoints(a));
    const quizPosition = quizVoters.findIndex((x) => x.voterId === voterId) + 1;
    const quizParticipants = quizVoters.length;
    res.json({
      detail: summary.sort((a, b) => a.pollId - b.pollId),
      quizPosition: quizPosition,
      quizParticipants: quizParticipants,
      totalPosition: totalPosition,
      totalParticipants: totalParticipants,
    });
  } catch (e) {
    await errorHandler(e);
    res.status(400).json({
      error: e.message || 'Unable to get user votes summary',
    });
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
    res.json({
      data: await voteLogsLib.getUserVotesByPollId({
        voterId,
        pollId: +pollId,
      }),
    });
  } catch (e) {
    await errorHandler(e);
    res.status(400).json({
      error: e.message || 'Unable to get user votes',
    });
  }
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
    res.json({
      data: (voter || {}).rank,
    });
  } catch (e) {
    await errorHandler(e);
    res.status(400).json({
      error: e.message || 'Unable to get voter rank',
    });
  }
};

export const getVoterData = async (req, res) => {
  try {
    const voterId = req.user.id;
    if (!voterId)
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_USER_DATA',
        statusCode: 400,
      });
    const { name, email, picture, accountName } = await voterLib.getVoterById(
      voterId
    );
    const voterPoints = await voterPointsLib.getVoterPoints(voterId);
    res.json({
      voterId,
      name,
      email,
      picture,
      points: (voterPoints || { points: 0 }).points,
      accountName,
    });
  } catch (e) {
    await errorHandler(e);
    res.status(400).json({
      error: e.message || 'Unable to get voter data',
    });
  }
};
