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
    if (poll && poll.dataValues) {
      result = poll.dataValues;
      if (result.poll_setting) {
        result.poll_setting = result.poll_setting.dataValues;
        if (result.poll_questions && result.poll_questions.length) {
          result.poll_questions = result.poll_questions[0].dataValues;
          if (result.poll_questions.poll_options && result.poll_questions.poll_options.length) {
            let options = [];
            for (let i in result.poll_questions.poll_options) {
              options.push(result.poll_questions.poll_options[i].dataValues);
            }
            result.poll_questions.poll_options = options;

            req.result = result;
            res.send(result);

          } else {
            return;
          }
        } else {
          return;
        }
      } else {
        return
      }
    } else {
      return
    }

  });


};

export default [getPollFromRDS];
