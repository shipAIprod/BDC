import insertDataIntoDDB from './insertPollIntoDDB';
import Poll from '../../../models/poll';
import PollQuestion from '../../../models/poll_question';
import PollOption from '../../../models/poll_option';
import PollSettings from '../../../models/poll_settings';

/**
 * Insert web polls into 'web-poll' DDB table
 */
 export default (req, res) => {
  Poll.findAll({
    where: {
      isDeleted: false,
    },
    include: [
    { model: PollQuestion, include: PollOption },
    {
      model: PollSettings,
      where: {
        WEBVotingEnabled: true
      }
    },
    ],
  })
  .then((polls) => {
    if (polls) {
      polls.forEach(poll => {
        insertDataIntoDDB({
          poll: currentPoll,
          userId: poll.userId,
          makePollActive: !!poll.isActive,
          isNew: false
        }, (err) => {
          if(err) {
            console.log('error when inserting into ddb', err);
            return;
          }
          console.log('Inserted into DDB: ', poll.id);
        });
      });
      res.status(200).end();
      return;
    }
    console.log('No web polls found');
  }).catch((err) => {
    console.error('Error @ addWebPolls', err);
  });
};
