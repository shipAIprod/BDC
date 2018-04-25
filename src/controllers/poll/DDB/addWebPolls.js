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
      {
        model: PollQuestion,
        include: PollOption
      },
      {
        model: PollSettings,
        where: {
          WEBVotingEnabled: true,
        },
      },
    ],
  })
  .then((polls) => {
    if (!polls) {
      res.status(404).end();
      return console.log('No web-enabled polls found');
    }
    res.status(200).end();
    polls.forEach((poll) => {
      insertDataIntoDDB({
        poll,
        userId: poll.userId,
        makePollActive: !!poll.isActive,
        isNew: false,
      }, (err) => {
        if (err) {
          console.log('error when inserting into ddb', err);
          return;
        }
        console.log('Inserted into DDB: ', poll.id);
      });
    });
  }).catch((err) => {
    console.error('addWebPolls: Error getting polls', err);
    res.status(400).end();
  });
};
