import connection from '../../modules/DDBConnection';
import Poll from '../../models/poll';
import User from '../../models/user';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings'

let uploadToServer = (req, res) => {
  let generatedNames = [];
  for (let i of req.files) {
    generatedNames.push(i.key);
  }
  res.send({generatedNames: generatedNames});
}
export default uploadToServer;

