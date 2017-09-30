import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import VotePercentages from './votePercentages';

const getPollList = (req, res) => {
  if(req.query.minimal) {
    return getMinimalPollList(req, res);
  }
  const offset = req.query.page && parseInt(req.query.page) && parseInt(req.query.page) - 1 || 0;
  const limit = req.query.limit && parseInt(req.query.limit) || 10;

  Poll.findAll({where: {userId: req.user.id, isDeleted: false},
    order: [['id', 'DESC']],
    limit,
    offset: offset * limit,
    include: [
      {model: PollQuestion, include: PollOption}, {model: PollSetting, where: {id: {$gt: 0}}},
    ],
  })
  .then(polls => {
    let result;
    let counter = 0;
    polls.forEach((poll) => {
      let sum = 0;
      poll.id && VotePercentages.getResults(poll.id, (data) => {
        for (const item in data.Item) {
          if (item && item !== 'pollId') {
            sum += data.Item[item].Overall;
          }
        }
        poll.dataValues.voteCount = sum;
        counter++;
        if (counter === polls.length) {
          res.send(polls);
        }
      });
    });
  })
  .catch(err => {
    res.status(500).end();
  });
};

const getMinimalPollList = (req, res) => {

  Poll.findAll({where: {userId: req.user.id, isDeleted: false},
    order: [['id', 'DESC']],
    include: [
      {model: PollQuestion},
    ],
  })
  .then(polls => {
    res.send(polls);
  })
  .catch(err => {
    res.status(500).end();
  });
};

export default getPollList;
