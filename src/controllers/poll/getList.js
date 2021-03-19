import Poll from '../../models/poll';
import User from '../../models/user';
import PollQuestion from '../../models/poll_question';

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
