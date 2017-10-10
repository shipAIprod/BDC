import sequelize from 'sequelize';
import PollQuestion from '../../models/poll_question';

const getUserLastPollsQuestions = function(req, res) {
  const userId = req.user.id;

  PollQuestion.findAll({
    where: {pollId:
      {
      $in: [ sequelize.literal(`SELECT id FROM polls WHERE userId=${userId} ORDER BY id DESC`)]
      }
    }
  })
  .then((pollQuestions) => {
    res.send(pollQuestions);
  }).catch((err) => {
    res.status(400).json({error: err});
  });
};


export default {
  getUserLastPollsQuestions
};
