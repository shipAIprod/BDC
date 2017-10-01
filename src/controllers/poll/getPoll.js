import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';

let getActive =  (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId}, include: [
    {model: PollQuestion, include: PollOption}, PollSettings]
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

let hasActivePoll = (userId, clb) => {
  Poll.findOne({where: {isActive: true, userId}}).then(poll => {
    if (poll) {
      typeof clb === 'function' && clb({id: poll.id});
    } else {
      typeof clb === 'function' && clb(false);
    }
  }).catch(err => {
    console.log('error while getting active poll by user id', err);
    typeof clb === 'function' && clb(false);
  });
};

let getPollById = (pollId, userId, successClb, errClb) => {
  if (!pollId || !userId) {
    return errClb && errClb({message: 'missing parameter'});
  }
  Poll.findOne({where: {id: pollId, userId, isDeleted: false}, include: [
    {model: PollQuestion, include: PollOption}, PollSettings
  ]})
    .then(poll => {
      if (poll) {
        successClb && successClb(poll);
        return;
      }
      errClb && errClb({message: 'no poll was found'});
    }).catch(err => {
    console.error('Error when gett:', err);
    errClb && errClb(err);
  });

};

export default {
  getActive,
  getPollById,
  hasActivePoll
}
