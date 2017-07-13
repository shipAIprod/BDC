import Poll from '../../models/poll'
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings'
import VotePercentages from './votePercentages';

let getPollList = (req, res) => {
  Poll.findAll({where: {userId: req.user.id, isDeleted: false},
    order: [['id', 'DESC']],
    limit: 30, include: [
    {model: PollQuestion, include: PollOption}, PollSetting
  ]})
    .then(polls => {
      let result;

      polls.forEach(poll => {
        let sum = 0;
        poll.id && VotePercentages.getResults(poll.id, data => {
          for (let item in data.Item) {
            if (item && item !== 'pollId') {
              sum += data.Item[item].Overall;
            }
          }
        });
        poll.dataValues.voteCount = sum;
      });
      res.send(polls);
    });
};

export default getPollList;
