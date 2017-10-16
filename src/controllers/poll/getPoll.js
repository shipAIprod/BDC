import User from '../../models/user';
import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import Template from '../../models/template';

const getActive = (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId},
    include: [
    {model: PollQuestion, include: PollOption}, PollSettings],
  }).then((poll) => {
    if (poll) {
      typeof clb === 'function' && clb(poll);
    } else {
      typeof clb === 'function' && clb(false);
    }
  }).catch((err) => {
    console.log('error while getting active poll by user id', err);
    typeof clb === 'function' && clb(false);
  });
};

const getActivePollIdByAccount = (accountName, clb) => {
  User.findOne({
    where: {
      accountName,
    },
  }).then((user) => {
    Poll.findOne({
      where: {
        userId: user.id,
        isActive: true,
      }
    }).then((poll) => {
      if (poll) {
        typeof clb === 'function'  && clb(false, poll.id);
      } else {
        typeof clb === 'function' && clb(true);
      }
    }).catch((err) => {
      typeof clb === 'function' && clb(err);
    })
  }).catch((err) => {
    typeof clb === 'function' && clb(err);
  })
};

const getActivePollByAccount = (accountName, clb) => {
  User.findOne({
    where: {accountName},
    include: [{
      model: Poll,
      where: {isActive: true, isDeleted: false},
      include: [
        {model: PollQuestion, include: PollOption},
        PollSettings,
      ],
    }],
  }).then((user) => {
    if (user && user.dataValues.polls && user.dataValues.polls[0]) {
      typeof clb === 'function' && clb(false, user.dataValues.polls[0]);
    } else {
      getLastActivePoll(accountName, (lastPollInfo) => {
        if (lastPollInfo && lastPollInfo.dataValues) {
          typeof clb === 'function' && clb(false, lastPollInfo.dataValues);
        } else {
          clb(true, null);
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
      where: {isActive: false, userId: user.id, isDeleted: false},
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

const getWebTemplateClass = (poll, cb) => {
  Template.findOne({
    where: {
      title: poll.poll_setting.WEBTemplateName,
    },
    attributes: ['class'],
  }).then((template) => {
    cb(false, template.class);
  }).catch((err) => {
    cb(err);
  });
};

const hasActivePoll = (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId}}).then((poll) => {
    if (poll) {
      typeof clb === 'function' && clb({id: poll.id});
    } else {
      typeof clb === 'function' && clb(false);
    }
  }).catch((err) => {
    console.log('error while getting active poll by user id', err);
    typeof clb === 'function' && clb(false);
  });
};

const getPollOptionsByQuestionId = (questionId, clb) => {
  PollOption.findAll({
    where: {
      questionId,
    },
  })
  .then((options) => {
    clb(null, options);
  })
  .catch((err) => {
    clb(err);
  });
};

const getPollByPollIdAndUserId = (pollId, userId, successClb, errorClb) => {
  if (!pollId || !userId) {
    return errorClb && errorClb({message: 'missing parameter'});
  }
  Poll.findOne({
    where: {
      id: pollId,
      userId,
      isDeleted: false,
    },
    include: [
      {
        model: PollQuestion,
        include: PollOption,
      },
      PollSettings,
    ]}).then((poll) => {
      if (poll) {
        if (poll.poll_setting.WEBVotingEnabled) {
          return getWebTemplateClass(poll, (err, type) => {
            if (err) {
              return typeof errorClb === 'function' && errorClb(err);
            }
            poll.poll_setting.WEBTemplateType = type;
            typeof successClb === 'function' && successClb(poll);
          });
        }
        typeof successClb === 'function' && successClb(poll);
      } else {
        typeof errorClb === 'function' && errorClb();
      }
    }).catch((err) => {
      console.error('Error when getPollByPollIdAndUserId:', err);
      typeof errorClb === 'function' && errorClb(err);
    });
};

const getPollByPollId = (pollId, clb) => {
  Poll.findOne({where: {id: pollId, isDeleted: 0},
    include: [
    {model: PollQuestion, include: PollOption}, PollSettings,
    ]})
  .then(poll => clb(false, poll));
};

const getCurrentPrevNextPolls = (pollId, clb) => {
  const data = {};
  function checkAllDataReceived() {
    return typeof data.prev !== 'undefined' && typeof data.next !== 'undefined';
  }

  getPollByPollId(pollId, (err, poll) => {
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
  getActive,
  getPollByPollIdAndUserId,
  hasActivePoll,
  getPollByPollId,
  getPollOptionsByQuestionId,
  getActivePollByAccount,
  getActivePollIdByAccount,
  getCurrentPrevNextPolls,
};
