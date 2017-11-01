import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import VotePercentages from '../../api/poll/votePercentages';

export function getPaginatedList (userId, page, limit, scsClb, errClb) {
  const offset = page && parseInt(page) && parseInt(page) - 1 || 0;
  limit = limit && parseInt(limit) || 10;

  Poll.findAll({where: {userId, isDeleted: false},
    order: [['id', 'DESC']],
    limit,
    offset: offset * limit,
    include: [
      {model: PollQuestion, include: PollOption},
      {
        model: PollSetting,
        include: [{
          model: Poll,
          include: {model: PollQuestion, attributes: ['question']},
          attributes: ['id']
        }],
        where: {id: {$gt: 0}}},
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
            typeof scsClb === 'function' && scsClb(polls);
          }
        });
      });
    })
    .catch(err => {
      console.log('error when getting poll list ', err);
      typeof errClb === 'function' && errClb();
    });
}

export function getMinimalPollList (userId, scsClb, errClb) {
  Poll.findAll({where: {userId, isDeleted: false},
    order: [['id', 'DESC']],
    include: [
      {model: PollQuestion},
    ],
  })
    .then(polls => {
      typeof scsClb === 'function' && scsClb(polls);
    })
    .catch(err => {
      typeof errClb === 'function' && errClb();
    });
}
