import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';

let getActive =  (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId}
  }).then(poll => {
    if (poll) {
      typeof clb === 'function' && clb(poll);
    } else {
      typeof clb === 'function' && clb(false);
    }
  }).catch(err => {
    console.log('error while getting active poll by user id', err);
    typeof clb === 'function' && clb(false);
  });
};

let getPollById = (pollId, userId, successClb, errClb) => {
  console.log('and here ', pollId, userId);
  if (!pollId || !userId) {
    return errClb && errClb();
  }
  Poll.findOne({where: {id: pollId, userId, isDeleted: false}, include: [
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

export default {
  getActive,
  getPollById
}
