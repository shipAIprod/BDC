import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import User from '../../models/user';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import getPoll from '../../controllers/poll/getPoll';

const getActivePollByAccountName = function(req, res, next) {
  if(typeof req.params.accountName !== 'string' || !req.params.accountName.trim().length) {
    return res.status(404).end();
  }

  getPoll.getActivePollByAccount(req.params.accountName, (err, poll) => {
    if (err ||
        !poll.poll_setting.WEBVotingEnabled ||
        !poll.poll_setting.WEBTemplateName) {
      poll = null;
    } else if(!poll.poll_setting.WEBShowCorrectOption) {
      poll.poll_setting.WEBCorrectOptionId = null;
      poll.poll_setting.WEBCorrectAnswerText = null;
    }
    res.json(poll);
  });
};

const getActivePollIdByAccountName = function(req, res) {
  if(typeof req.params.accountName !== 'string' || !req.params.accountName.trim().length) {
    return res.status(404).end();
  }
  getPoll.getActivePollIdByAccount(req.params.accountName, (err, pollId) => {
    if (err) {
      pollId = null;
    }
    res.json(pollId);
  });
};

const hasActivePoll = function(req, res, next) {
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
      if(['nextPoll', 'static'].indexOf(viewType) !== -1) {
        poll.isActive = true;
      }
      if(!poll.poll_setting.WEBShowCorrectOption) {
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

export default {
  getActivePollByUserId,
  getActivePollByAccountName,
  hasActivePoll,
  getWebPollByPollId,
  getActivePollIdByAccountName,
};
