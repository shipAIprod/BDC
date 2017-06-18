import Poll from '../../models/poll'
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings'

let getPollFromRDS = (req, res) => {
  var id = req.params.id;
  if (!id) {
    return res.status(400).json({ error: 'missing parameter'});
  }

  Poll.findOne({where: {id: +id}, include: [
    {model: PollQuestion, include: PollOption}, PollSettings
  ]})
    .then(poll => {
      res.send(poll);
      return;
    let result;
    if (poll && poll.dataValues &&
        poll.dataValues.poll_setting &&
        poll.dataValues.poll_questions && poll.dataValues.poll_questions.length &&
        poll.dataValues.poll_questions[0].dataValues.poll_options && poll.dataValues.poll_questions[0].dataValues.poll_options.length) {
      result = poll.dataValues;
      result.poll_setting = result.poll_setting.dataValues;
      // TODO: Extend to work for any # of questions
      result.poll_questions = result.poll_questions[0].dataValues;

      let options = [];
      for (let i in result.poll_questions.poll_options) {
        options.push(result.poll_questions.poll_options[i].dataValues);
      }
      result.poll_questions.poll_options = options;

      req.result = result;
      res.send(result);
    } else {
      return res.status(404);
    }

  });


};

export default [getPollFromRDS];
