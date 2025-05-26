import { Op } from 'sequelize';
import { v4 as uuid } from 'uuid';
import BallotError from './BallotError';
import VoteLog from '../../models/vote_log';
import database from '../../lib/database';

export const getPollsByVoterId = async (voterId) => {
  try {
    const logs = await VoteLog.findAll({
      attributes: ['pollId'],
      where: { voterId },
    });
    return logs.map((log) => log.get({ plain: true })) || [];
  } catch (e) {
    throw new BallotError({
      id: 'GET_POLLS_BY_VOTER_ID',
      message: e,
      statusCode: 500,
    });
  }
};

export const insertVoteStartTimeStamp = async ({ voterId, pollId, accountName }) => {
  try {
    const voteId = uuid();
    await VoteLog.create({
      voterId,
      voteId,
      pollId,
      startTimeStamp: new Date(),
      accountName,
    });
    return voteId;
  } catch (e) {
    throw new BallotError({
      id: 'INSERT_VOTE_START_TIMESTAMP',
      message: e,
      statusCode: 500,
    });
  }
};

export const updateVoteStartTimeStamp = async ({ voterId, voteId }) => {
  try {
    const transaction = await database.transaction();
    try {
      const [affectedCount] = await VoteLog.update(
        { startTimeStamp: new Date() },
        {
          where: { voterId, voteId },
          transaction,
        },
      );

      if (affectedCount === 0) {
        throw new Error('Vote not found');
      }

      await transaction.commit();
      return voteId;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (e) {
    throw new BallotError({
      id: 'UPDATE_VOTE_START_TIMESTAMP',
      message: e,
      statusCode: 500,
    });
  }
};

export const getLogEntry = async ({ voterId, voteId }) => {
  try {
    const log = await VoteLog.findOne({
      where: { voterId, voteId },
    });
    return log ? log.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      id: 'GET_LOG_ENTRY',
      message: e,
      statusCode: 500,
    });
  }
};

export const hasVotedForOption = async ({ voterId, optionId }) => {
  try {
    const log = await VoteLog.findOne({
      where: {
        voterId,
        optionId: +optionId,
      },
    });
    return !!log;
  } catch (e) {
    throw new BallotError({
      id: 'HAS_VOTED_FOR_OPTION',
      message: e,
      statusCode: 500,
    });
  }
};

export const log = async ({
  voterId,
  voteId,
  optionId,
  weight,
  points = 0,
  endTimeStamp,
  answer,
}) => {
  try {
    const transaction = await database.transaction();
    try {
      const updateData = {
        points,
        weight,
        endTimeStamp,
      };

      if (optionId) {
        updateData.optionId = optionId;
      }
      if (answer) {
        updateData.answer = answer;
      }

      const [affectedCount] = await VoteLog.update(updateData, {
        where: { voterId, voteId },
        transaction,
      });

      if (affectedCount === 0) {
        throw new Error('Vote not found');
      }

      await transaction.commit();
      return endTimeStamp;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (e) {
    throw new BallotError({
      id: 'LOG_VOTE',
      message: e,
      statusCode: 500,
    });
  }
};

export const getTopVotesForPoll = async ({ pollId, limit }) => {
  try {
    const logs = await VoteLog.findAll({
      where: {
        pollId: +pollId,
        points: { [Op.gt]: 0 },
      },
      order: [['points', 'DESC']],
      limit,
    });
    return logs.map((log) => log.get({ plain: true })) || [];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_TOP_VOTES_FOR_POLL',
      statusCode: 400,
    });
  }
};

export const getUserVotesByPollId = async ({ voterId, pollId }) => {
  try {
    const votes = await VoteLog.findAll({
      where: {
        voterId,
        pollId: +pollId,
      },
    });
    return votes.map((vote) => vote.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTE_LOGS_BY_POLL_ID',
      statusCode: 500,
    });
  }
};

export const getUserLastVoteByPollId = async ({ voterId, pollId }) => {
  try {
    const votes = await VoteLog.findAll({
      where: {
        voterId,
        pollId: +pollId,
      },
      order: [['endTimeStamp', 'DESC']],
    });

    const filteredVotes = votes
      .map((vote) => vote.get({ plain: true }))
      .filter((vote) => vote.optionId || vote.answer);

    return filteredVotes[0] || null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_LAST_VOTE_BY_POLL_ID',
      statusCode: 500,
    });
  }
};

export const getVoteLogs = async (pollId) => {
  try {
    const logs = await VoteLog.findAll({
      where: { pollId: +pollId },
      attributes: ['voterId', 'pollId', 'optionId', 'dateTime'],
    });
    return logs.map((log) => log.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_VOTERS',
      statusCode: 500,
    });
  }
};

export const getVoteLogsByAccountName = async (accountName) => {
  try {
    const logs = await VoteLog.findAll({
      where: { accountName },
    });
    return logs.map((log) => log.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_VOTERS',
      statusCode: 500,
    });
  }
};
