import Poll from '../models/poll'
import PollQuestion from '../models/poll_question';
import PollOption from '../models/poll_option';
import PollSettings from '../models/poll_settings'

export default (pollId, userId, successClb, errClb) => {
  console.log('and here ', pollId, userId);
  if (!pollId || !userId) {
    return errClb && errClb();
  }
  Poll.findOne({where: {id: pollId, userId}, include: [
    {model: PollQuestion, include: PollOption}, PollSettings
  ]})
    .then(poll => {
      if (poll) {
        successClb && successClb(poll);
        return;
      }
      errClb && errClb();
    }).catch(err => {
    console.error('Error when gett:', err);
    errClb && errClb();
  });

};
