import Poll from '../../models/poll';
import User from '../../models/user';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import VotePercentages from '../../api/poll/votePercentages';
import sequelize from 'sequelize';

export function getPaginatedList(options, scsClb, errClb) {
  let { userId, page, limit, filter } = options;
  const offset = page && parseInt(page) && parseInt(page) - 1 || 0;
  limit = limit && parseInt(limit) || 10;
  const pollSettingsWhere = { id: { $gt: 0 } };
  if (filter) {
    const allowedFilterValues = ['facebookEnabled', 'twitterEnabled', 'WEBVotingEnabled', 'smsEnabled', 'scheduled'];
    for (let i = 0; i < filter.length; i++) {
      if (allowedFilterValues.indexOf(filter[i]) !== -1) {
        pollSettingsWhere[filter[i]] = 1;
      }
    }
  }

  Poll.findAll({
      where: { userId, isDeleted: false },
      order: [
        ['position', 'ASC'],
        ['id', 'DESC'],
      ],
      limit,
      offset: offset * limit,
      include: [{
          model: PollQuestion,
          include: PollOption,
        },
        {
          model: PollSetting,
          include: [{
            model: Poll,
            include: { model: PollQuestion, attributes: ['question'] },
            attributes: ['id'],
          }],
          where: pollSettingsWhere
        },
      ],
    })
    .then((polls) => {
      let result;
      let counter = 0;
      if (!polls.length) return scsClb([]);
      polls.forEach((poll) => {
        let sum = 0;
        poll.id && VotePercentages.getResults(poll.id, (data) => {
          for (const item in data.Item.Overall) {
            if (!data.Item.Overall.hasOwnProperty(item)) continue;
            sum += data.Item.Overall[item];
          }
          poll.dataValues.voteCount = sum;
          counter++;
          if (counter === polls.length) {
            scsClb(polls);
          }
        });
      });
    })
    .catch((err) => {
      console.log('error when getting poll list ', err);
      errClb();
    });
}

export function getTotalPollCount(cb) {
  User.findAndCountAll({
    attributes: ['userId'],
    where: {
      planId: 1
    },
    include: [
    {
      model: Poll,
      attributes: ['id', 'userId', 'isDeleted'],
      where: {
        isDeleted: false
      }
    }]
  })
  .then((result) => {
    cb(null, result.count);
  })
  .catch((err) =>{
    cb(err);
  });
}

export function getPublicList({lowerLimit, upperLimit}, cb) {
  User.findAll({
    attributes: ['userId'],
    where: {
      planId: 1
    },
    /*
      duplicating: false is required due to a known bug
      https://github.com/sequelize/sequelize/issues/3007
      https://github.com/sequelize/sequelize/issues/6073
    */
    offset: lowerLimit,
    limit: upperLimit - lowerLimit,
    include: [
    {
      model: Poll,
      attributes: ['id', 'userId', 'isDeleted'],
      where: {
        isDeleted: false
      },
      duplicating: false,
      order: [
        ['id', 'DESC']
      ],
      include: [
        {
          model: PollQuestion,
          duplicating: false,
          attributes: ['pollId', 'question']
        },
      ]
    }]
  })
  .then((userData) => {
    cb(null, userData);
  })
  .catch((err) =>{
    cb(err);
  });
}

export function getMinimalPollList(userId, scsClb, errClb) {
  Poll.findAll({
      where: { userId, isDeleted: false },
      order: [
        ['position', 'ASC'],
        ['id', 'DESC']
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
