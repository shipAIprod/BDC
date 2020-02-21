import Poll from '../../models/poll';
import User from '../../models/user';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import VotePercentages from '../../api/poll/votePercentages';
const { Op } = require("sequelize");

export const getPaginatedList = async (options, cb) => {
  let { userId, page, limit, filter, question } = options;
  const offset = page && parseInt(page) && parseInt(page) - 1 || 0;
  limit = limit && parseInt(limit) || 10;
  const pollSettingsWhere = { id: { [Op.gt]: 0 } };
  if (filter) {
    const allowedFilterValues = ['facebookEnabled', 'twitterEnabled', 'WEBVotingEnabled', 'smsEnabled', 'scheduled'];
    for (let i = 0; i < filter.length; i++) {
      if (allowedFilterValues.indexOf(filter[i]) !== -1) {
        pollSettingsWhere[filter[i]] = 1;
      }
    }
  }

  const polls = await Poll.findAll({
    where: {
      userId,
      isDeleted: false
    },
    order: [
        ['position', 'ASC'],
    ],
    limit,
    offset: offset * limit,
    include: [{
      model: PollQuestion,
      where: {
        question: question ? {
          [Op.like]: `%${question}%`
        } : {
          [Op.ne]: null
        }
      },
      include: PollOption,
    },
    {
      model: PollSetting,
      include: [{
        model: Poll,
        include: {
          model: PollQuestion,
          attributes: ['question'],
        },
        attributes: ['id'],
      }],
      where: pollSettingsWhere,
    },
    ],
  });
  let result;
  let counter = 0;
  if (!polls.length) cb([]);
  polls.forEach((poll) => {
    let sum = 0;
    poll.id && VotePercentages.getResults(poll.id, (data) => {
      if(data && data.Item && data.Item.Overall) {
        for (const item in data.Item.Overall) {
          if (!data.Item.Overall.hasOwnProperty(item)) continue;
          sum += data.Item.Overall[item];
        }
      }

      poll.dataValues.voteCount = sum;
      counter++;
      if (counter === polls.length) {
        cb(polls);
      }
    });
  });
}

export function getTotalPollCount(cb) {
  User.findAndCountAll({
    attributes: ['userId'],
    where: {
      planId: 1,
    },
    include: [{
      model: Poll,
      attributes: ['id', 'userId', 'isDeleted'],
      where: {
        isDeleted: false,
      },
    }],
  })
    .then((result) => {
      cb(null, result.count);
    })
    .catch((err) => {
      cb(err);
    });
}

export function getPublicList({ lowerLimit, upperLimit }, cb) {
  User.findAll({
    attributes: ['userId'],
    where: {
      planId: 1,
    },
      /*
        duplicating: false is required due to a known bug
        https://github.com/sequelize/sequelize/issues/3007
        https://github.com/sequelize/sequelize/issues/6073
      */
    offset: lowerLimit,
    limit: upperLimit - lowerLimit,
    include: [{
      model: Poll,
      attributes: ['id', 'userId', 'isDeleted'],
      where: {
        isDeleted: false,
      },
      duplicating: false,
      order: [
          ['id', 'DESC'],
      ],
      include: [{
        model: PollQuestion,
        duplicating: false,
        attributes: ['pollId', 'question'],
      }],
    }],
  })
  .then((userData) => {
    cb(null, userData);
  })
  .catch((err) => {
    cb(err);
  });
}

export function getMinimalPollList(userId, scsClb, errClb) {
  Poll.findAll({
    where: { userId, isDeleted: false },
    order: [
        ['position', 'ASC'],
    ],
    include: [
        { model: PollQuestion },
    ],
  })
  .then((polls) => {
    scsClb(polls);
  })
  .catch((err) => {
    errClb();
  });
}
