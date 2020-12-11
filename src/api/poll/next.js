import PollQuestion from '../../models/poll_question';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';

const getLatestPollQuestions = function(req, res) {
  const userId = req.user.id;

  PollQuestion.findAll({
    include: [{
      model: Poll,
      where: {
        userId,
        isDeleted: false
      },
      include: [{
        attributes: [ 'WEBVotingEnabled' ],
        model: PollSettings,
        where: {
          WEBVotingEnabled: true
        }
      }]
    }]
  })
  .then((pollQuestions) => {
    res.send(pollQuestions);
  }).catch((err) => {
    res.status(400).json({error: err});
  });
};


export default {
  getLatestPollQuestions
};
