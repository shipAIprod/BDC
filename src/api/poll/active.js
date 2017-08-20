import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import User from '../../models/user';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import getPoll from '../../controllers/poll/getPoll';


const getActivePollByAccount = (accountName, clb) => {
  User.findOne({
    where: {accountName},
    include: [{
      model: Poll,
      where: {isActive: true},
      include: [
        {model: PollQuestion, include: PollOption},
        PollSettings,
      ],
    }],
  }).then((user) => {
    if (user && user.dataValues.polls && user.dataValues.polls[0]) {
      typeof clb === 'function' && clb(user.dataValues.polls[0]);
    } else {
      getLastActivePoll(accountName, (lastPollInfo) => {
        if (lastPollInfo && lastPollInfo.dataValues) {
          typeof clb === 'function' && clb(lastPollInfo.dataValues);
        } else {
          clb(null);
        }
      });
    }
  });
};

let getLastActivePoll = (accountName, clb) => {
  User.findOne({where: {accountName}})
  .then((user) => {
    Poll.findAll({order: [['stopDate', 'DESC']],
      limit: 1,
      where: {isActive: false, userId: user.id},
      include: [
        {model: PollQuestion, include: PollOption},
        PollSettings,
      ],
    })
    .then((poll) => {
      typeof (clb) === 'function' && clb(poll[0]);
    });
  });
};

const getActivePollByUserId = function(req, res, next) {
  const userId = req.user.id;
  getPoll.getActive(userId, (poll) => {
    res.status(200).json(poll);
  });
};

const getPollByPollId = (pollId, clb) => {
  Poll.findOne({where: {id: pollId, isDeleted: 0},
    include: [
    {model: PollQuestion, include: PollOption}, PollSettings,
    ]})
  .then(poll => clb(poll));
};

const getCurrentPrevNextPolls = (pollId, clb) => {
  const data = {};
  function checkAllDataReceived() {
    return typeof data.prev !== 'undefined' && typeof data.next !== 'undefined';
  }

  getPollByPollId(pollId, (poll) => {
    if (!poll) {
      clb(null);
      return;
    }
    data.current = poll.dataValues;
    Poll.findOne({where: {id: {$lt: pollId}, isDeleted: 0, userId: poll.userId},
      order: [['id', 'DESC']],
      include: [PollQuestion]})
      .then((prevPoll) => {
        data.prev = prevPoll && prevPoll.dataValues;
        checkAllDataReceived() && clb(data);
      });
    Poll.findOne({where: {id: {$gt: pollId}, isDeleted: 0, userId: poll.userId},
      include: [PollQuestion]})
      .then((nextPoll) => {
        data.next = nextPoll && nextPoll.dataValues;
        checkAllDataReceived() && clb(data);
      });
  });
};

export default {
  getActivePollByAccount,
  getActivePollByUserId,
  getPollByPollId,
  getCurrentPrevNextPolls,
};
