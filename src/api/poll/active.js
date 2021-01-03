import getPoll from '../../controllers/poll/getPoll';
import * as pollLib from '../../lib/poll';

const getActivePollByAccountName = function(req, res) {
  if (typeof req.params.accountName !== 'string' || !req.params.accountName.trim().length) {
    return res.status(404).end();
  }

  getPoll.getActivePollByAccount(req.params.accountName, (err, poll) => {
    if (err ||
        !poll.poll_setting.WEBVotingEnabled ||
        !poll.poll_setting.WEBTemplateName) {
      poll = null;
    } else if (!poll.poll_setting.WEBShowCorrectOption) {
      poll.poll_setting.WEBCorrectOptionId = null;
      poll.poll_setting.WEBCorrectAnswerText = null;
    }
    res.json(poll);
  });
};

const getActivePollIdByAccountName = function(req, res) {
  if (typeof req.params.accountName !== 'string' || !req.params.accountName.trim().length) {
    return res.status(404).end();
  }
  getPoll.getActivePollIdByAccount(req.params.accountName, (err, pollId) => {
    if (err) {
      pollId = null;
    }
    res.json(pollId);
  });
};

const hasActivePoll = function(req, res) {
  const userId = req.user.id;
  getPoll.hasActivePoll(userId, (poll) => {
    res.status(200).json(poll);
  });
};

const getWebPollByPollId = function(req, res) {
  const pollId = req.params.pollId || req.query.id || null;
  const viewType = req.query.viewType || 'static';
  if (isNaN(Number(pollId))) {
    return res.status(404).end();
  }
  getPoll.getPollByPollId(pollId, (err, poll) => {
    if (err || !poll || !poll.poll_setting ||
        !poll.poll_setting.WEBVotingEnabled ||
        !poll.poll_setting.WEBTemplateName) {
      poll = null;
    } else {
      if (['nextPoll', 'static'].indexOf(viewType) !== -1) {
        poll.isActive = true;
      }
      if (!poll.poll_setting.WEBShowCorrectOption) {
        poll.poll_setting.WEBCorrectOptionId = null;
        poll.poll_setting.WEBCorrectAnswerText = null;
      }
    }
    res.send(poll);
  });
};

const getActivePollByUserId = function(req, res) {
  getPoll.getActive(req.user.id, (poll) => {
    res.send(poll);
  });
};

const getLatestPoll = async (req, res, next) => {
  try {
    const poll = await getPoll.getLatestPollWithSettingsByUserId(req.user.id);
    res.send(poll);
  } catch (err) {
    console.error('Get last poll:', err.message);
    console.error(err.stack);
    next(err);
  }
};

const findSMSPollToStop = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          id: userId
        }
      }
    } = req;
    const activePoll = await pollLib.getActivePollIdByUserId(userId);
    if ((activePoll || {}).SMS) {
      req.data.pollIdToStop = activePoll.pollId;
      return next();
    }
    return res.json({});
  } catch (e) {
    next(e);
  }
};

export default {
  getActivePollByUserId,
  getActivePollByAccountName,
  hasActivePoll,
  getWebPollByPollId,
  getActivePollIdByAccountName,
  getLatestPoll,
  findSMSPollToStop
};
