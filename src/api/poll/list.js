import Poll from '../../models/poll'
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings'
import VotePercentages from './votePercentages';

let getPollList = (req, res) => {
  let offset = req.query.page && parseInt(req.query.page) && parseInt(req.query.page) - 1 || 0;
  let limit = req.query.limit && parseInt(req.query.limit) || 10;
  Poll.findAll({where: {userId: req.user.id, isDeleted: false},
    order: [['id', 'DESC']],
    limit: limit,
    offset: offset * limit,
    include: [
      {model: PollQuestion, include: PollOption}, PollSetting
    ]
  })
    .then(polls => {
      let result;
      let counter = 0;
      polls.forEach(poll => {
        let sum = 0;
        poll.id && VotePercentages.getResults(poll.id, data => {
          for (let item in data.Item) {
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
    });
};

export default getPollList;
