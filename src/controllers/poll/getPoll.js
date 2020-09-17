import User from '../../models/user';
import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import Template from '../../models/template';
import BallotError from '../../lib/errors/BallotError';
const { Op } = require('sequelize');

const getActive = (userId, clb) => {
  Poll.findOne({
    where: { isActive: true, userId },
    include: [
      { model: PollQuestion, include: PollOption },
      PollSettings
    ],
  }).then((poll) => {
    if (poll) {
      clb(poll);
    } else {
      clb(false);
    }
  }).catch((err) => {
    console.log('error while getting active poll by user id', err);
    clb(false);
  });
};

// @todo replace getActive with getActiveAsync and rename this one
const getActiveAsync = async (userId) => {
  try {
    return await Poll.findOne({
      where: {
        isActive: true,
        userId
      },
      include: [
        {
          model: PollQuestion,
          include: PollOption
        },
        PollSettings
      ],
    })
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ACTIVE',
      statusCode: 500
    });
  }
};

const getActivePollIdByAccount = (accountName, clb) => {
  User.findOne({
    include: {
      model: Poll,
      where: {
        isActive: true,
      },
    },
    where: {
      accountName,
    },
  }).then((user) => {
    if (!user || !user.polls || !user.polls.length) {
      return clb(true);
    }
    clb(null, user.polls[0].id);
  }).catch((err) => {
    clb(err);
  });
};

const getActivePollByAccount = (accountName, clb) => {
  User.findOne({
    where: { accountName },
    include: [{
      model: Poll,
      where: { isActive: true, isDeleted: false },
      include: [
        { model: PollQuestion, include: PollOption },
        PollSettings,
      ],
    }],
  })
    .then((user) => {
      if (user && user.polls && user.polls.length) {
        if (user.logo) {
          user.polls[0].dataValues.userLogo = user.logo;
        }

        clb(null, user.polls[0]);
      } else {
        getLastActivePoll(accountName, (lastPollInfo) => {
          if (lastPollInfo) {
            clb(null, lastPollInfo);
          } else {
            clb(true);
          }
        });
      }
    })
    .catch((err) => {
      clb(err);
    });
};

const getLastActivePoll = (accountName, clb) => {
  User.findOne({ where: { accountName } })
    .then((user) => {
      if (!user || !user.id) {
        return clb(null);
      }
      Poll.findAll({
        order: [
          ['stopDate', 'DESC']
        ],
        limit: 1,
        where: { isActive: false, userId: user.id, isDeleted: false },
        include: [
          { model: PollQuestion, include: PollOption },
          PollSettings,
        ],
      })
        .then((poll) => {
          if (user.logo) {
            poll[0].dataValues.userLogo = user.logo;
          }
          clb(poll[0]);
        })
        .catch(() => {
          clb(null);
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
  Poll.findOne({ where: { isActive: true, userId } }).then((poll) => {
    if (poll) {
      clb({ id: poll.id });
    } else {
      clb(false);
    }
  }).catch((err) => {
    console.log('error while getting active poll by user id', err);
    clb(false);
  });
};

const hasActivePollAsync = (userId) => Poll.findOne({ where: { isActive: true, userId } });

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
    return errorClb && errorClb({ message: 'missing parameter' });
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
      PollSettings
    ]
  }).then((poll) => {
    if (poll && poll.poll_setting) {
      if (poll.poll_setting.WEBVotingEnabled) {
        return getWebTemplateClass(poll, (err, type) => {
          if (err) {
            return errorClb(err);
          }
          poll.poll_setting.WEBTemplateType = type;
          successClb(poll);
        });
      }
      successClb(poll);
    } else {
      errorClb();
    }
  }).catch((err) => {
    console.error('Error when getPollByPollIdAndUserId:', err);
    errorClb(err);
  });
};

const getPollByPollQuestionAndUserId = (question, userId) =>
  Poll.findOne({
    where: {
      userId,
      isDeleted: false,
    },
    include: [{
      model: PollQuestion,
      where: {
        question
      },
      include: PollOption,
    }]
  });

const getPollQuestionByPollId = (pollId, cb) => {
  Poll.findOne({
    attributes: ['id', 'isDeleted'],
    where: {
      id: pollId,
      isDeleted: false
    },
    include: [{
      model: PollQuestion,
      attributes: ['pollId', 'question']
    }]
  })
    .then((poll) => {
      cb(null, poll);
    })
    .catch((err) => {
      cb(err);
    });
};

const getPollByPollId = (pollId, clb, getLogo = true) => {
  Poll.findOne({
    where: {
      id: pollId,
      isDeleted: 0
    },
    include: [
      {
        model: PollQuestion,
        include: PollOption
      },
      PollSettings,
    ]
  })
  .then((poll) => {
    if (getLogo) {
      getUserLogo(poll.userId, (logo) => {
        if (logo) {
          poll.dataValues.userLogo = logo;
        }
        clb(null, poll);
      });
    } else {
      clb(null, poll);
    }
  })
  .catch((err) => {
    clb(err);
  });
};

const getUserLogo = (userId, cb) => {
  User.findOne({
    where: {
      userId
    },
    attributes: ['logo']
  })
  .then((user) => {
    cb(null, user.logo);
  })
  .catch((err) => {
    cb(err);
  });
};

const getAdjacentPollByPollId = (pollId, cb, next = true) => {
  Poll.findOne({
    where: {
      id: pollId,
    }
  })
  .then((poll) => {
    if (!poll || !poll.userId || !poll.position) {
      return cb(true);
    }

    let queryCondition = {
      [Op.lt]: poll.position
    };
    const orderCondition = [
      ['position', 'DESC']
    ];

    if (next) {
      queryCondition = {
        [Op.gt]: poll.position
      };
      orderCondition[0][1] = 'ASC';
    }

    Poll.findOne({
      where: {
        position: queryCondition,
        isDeleted: 0,
        userId: poll.userId
      },
      order: orderCondition
    })
    .then((pollData) => {
      if (!pollData || !pollData.id) {
        return cb(null, null);
      }
      cb(null, pollData.id);
    })
    .catch((err) => {
      cb(err);
    });
  })
  .catch((err) => {
    cb(err);
  });
};

const getPollOwner = (pollId, clb) => {
  Poll.findOne({
    where: {
      id: pollId,
      isDeleted: 0
    },
    attributes: ['userId'],
  })
    .then((poll) => {
      clb(null, poll.userId);
    })
    .catch((err) => {
      clb(err);
    });
};

const havePollAccess = (pollId, userId, cb) => {
  Poll.count({
    where: {
      id: pollId,
      userId,
      isDeleted: 0
    }
  })
  .then((count) => {
    cb(null, count);
  })
  .catch((err) => {
    cb(err);
  });
};

const getActiveInfoByUserId = (userId, cb) => {
  User.findOne({
    attributes: ['accountName', 'userId'],
    include: {
      required: false,
      model: Poll,
      where: {
        isActive: true,
        isDeleted: false
      },
      attributes: ['id', 'userId']
    },
    where: {
      userId
    }
  })
  .then((data) => {
    cb(null, data);
  })
  .catch((err) => {
    cb(err);
  });
};

const getLatestPollByUserId = (userId, cb) => {
  Poll.findOne({
    where: {
      userId,
      isDeleted: 0
    },
    order: [
      ['position']
    ]
  })
  .then((data) => {
    cb(null, data);
  })
  .catch((err) => {
    cb(err);
  });
};

const getLatestPollWithSettingsByUserId = (userId) =>
  Poll.findOne({
    where: {
      userId,
      isDeleted: 0
    },
    include: [PollSettings],
    order: [
      ['createdAt', 'DESC']
    ]
  });

const getAllPollsByUserId = (userId) =>
  Poll.findAll({
    where: {
      userId,
      isDeleted: 0
    },
    include: [
      {
        model: PollQuestion,
        include: PollOption,
      },
      PollSettings
    ],
    order: [
      ['position']
    ]
  });

const filterPollsByTextReply = (polls, {filter, replace}) => {
  const matchingSet = [];
  polls.forEach((poll) => {
    if (poll.poll_setting &&
       poll.poll_setting.textReply &&
       poll.poll_setting.textReply.toLowerCase().indexOf(filter.toLowerCase()) !== -1) {
      if (typeof replace === 'string') {
        poll.poll_setting.textReply = poll.poll_setting.textReply.replace(filter, replace);
      }
      matchingSet.push(poll);
    }
  });
  return matchingSet;
};

const getPollByQuestionAndUserId = (question, userId) =>
  Poll.findOne({
    where: {
      isDeleted: 0,
      userId
    },
    include: [
      {
        model: PollQuestion,
        where: {
          question
        }
      }
    ]
  });

const getPollsByQuestion = (question) =>
  Poll.findAll({
    where: {
      isDeleted: 0
    },
    include: [
      {
        model: PollQuestion,
        where: {
          question
        },
        include: PollOption,
      }
    ]
  });

const getPollByPollIdAndUserIdAsync = (userId, pollId) =>
  Poll.findOne({
    where: {
      isDeleted: 0,
      userId,
      id: pollId
    },
    include: [{
      model: PollSettings
    }]
  });

export default {
  getActive,
  getActiveAsync,
  getPollByPollIdAndUserId,
  getPollByPollQuestionAndUserId,
  getPollQuestionByPollId,
  hasActivePoll,
  hasActivePollAsync,
  getPollByPollId,
  getPollOptionsByQuestionId,
  getLatestPollByUserId,
  getLatestPollWithSettingsByUserId,
  getActivePollByAccount,
  getActivePollIdByAccount,
  getPollOwner,
  getAdjacentPollByPollId,
  getActiveInfoByUserId,
  havePollAccess,
  getAllPollsByUserId,
  filterPollsByTextReply,
  getPollByQuestionAndUserId,
  getPollsByQuestion,
  getPollByPollIdAndUserIdAsync
};
