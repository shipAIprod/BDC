const Keywords = require('../../models/keywords');
const BallotError = require('../lib/BallotError');

exports.getByPollId = async (pollId) => {
  try {
    const data = await Keywords.findAll({
      where: {
        pollId: +pollId,
      },
    });
    return data.map((item) => item.get({ plain: true })) || [];
  } catch (error) {
    throw new BallotError({
      message: error,
      id: 'GET_BY_POLL_ID',
      statusCode: 400,
    });
  }
};
