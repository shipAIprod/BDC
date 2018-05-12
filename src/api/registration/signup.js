import User from '../../models/poll'
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings'

let getPollList = (req, res) => {
  Poll.findAll({where: {userId: req.user.id, isDeleted: false},
    order: [['position', 'ASC'], ['id', 'DESC']],
    limit: 30, include: [
      {model: PollQuestion, include: PollOption}, PollSetting
    ]})
    .then(poll => {
      let result;
      res.send(poll);
    });
};

export default getPollList;
