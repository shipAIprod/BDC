import BallotError from '../../lib/errors/BallotError';
import * as pollLib from '../../lib/poll';

export const getActivePollByAccountName = async (req, res, next) => {
  try {
    const { accountName } = req.params;
    const poll = await pollLib.get.getActivePollByAccount(accountName);
    res.json(poll);
  } catch (err) {
    next(err);
  }
};

export const getActivePollIdByAccountName = async (req, res, next) => {
  try {
    const { accountName } = req.params;
    const pollId = await pollLib.get.activePollIdByAccountName(accountName);
    res.json(pollId);
  } catch (err) {
    next(err);
  }
};

export const hasActivePoll = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const poll = await pollLib.get.hasActivePoll(userId);
    res.json(poll);
  } catch (err) {
    next(err);
  }
};

export const getWebPollByPollId = async (req, res, next) => {
  try {
    const pollId = req.params.pollId || req.query.id || null;
    const { viewType = 'static' } = req.query;
    if (isNaN(Number(pollId))) {
      throw new BallotError({
        id: 'GET_WEB_POLL_BY_ID',
        message: 'Wrong format of pollId',
        statusCode: 400
      });
    }

    const poll = await pollLib.get.byId(pollId);
    if (!poll || !poll.poll_setting ||
      !poll.poll_setting.WEBVotingEnabled ||
      !poll.poll_setting.WEBTemplateName) return res.json(null);

    if (!['nextPoll', 'static'].includes(viewType)) {
      poll.isActive = true;
    }

    if (!poll.poll_setting.WEBShowCorrectOption) {
      poll.poll_setting.WEBCorrectOptionId = null;
      poll.poll_setting.WEBCorrectAnswerText = null;
    }

    res.json(poll);
  } catch (err) {
    next(err);
  }
};

export const getActivePollByUserId = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new BallotError({
        id: 'GET_ACTIVE_POLL_BY_USER_ID',
        message: 'User not found',
        statusCode: 404
      });
    }
    const poll = await pollLib.get.active(req.user.id);
    res.json(poll);
  } catch (err) {
    next(err);
  }
};

export const getLatestPoll = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new BallotError({
        id: 'GET_ACTIVE_POLL_BY_USER_ID',
        message: 'User not found',
        statusCode: 404
      });
    }
    const poll = await pollLib.get.latestPollByUserId(req.user.id);
    res.send(poll);
  } catch (err) {
    next(err);
  }
};

export const findSMSPollToStop = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          id: userId
        }
      }
    } = req;
    const activePoll = await pollLib.get.activePollIdByUserId(userId);
    if ((activePoll || {}).SMS) {
      req.data.pollIdToStop = activePoll.pollId;
      return next();
    }
    return res.json({});
  } catch (e) {
    next(e);
  }
};
