import insertDataIntoDDB from './insertPollIntoDDB';
import Poll from '../../../models/poll';
import PollQuestion from '../../../models/poll_question';
import PollOption from '../../../models/poll_option';
import PollSettings from '../../../models/poll_settings';

let submittedJobs = false;
const pollUpdates = [];
const processLimit = {
  local: 2,
  staging: 10,
  prod: 30
};
let processerHandle;

function processUpdates() {
  let i = 0;
  while(pollUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
    insertDataIntoDDB(pollUpdates.pop(), (err) => {
      if (err) {
        return console.log('error when inserting into ddb', err);
      }
    });
  }
  console.log('addWebPolls: Remaining', pollUpdates.length);
  if(submittedJobs && !pollUpdates.length) {
    clearInterval(processerHandle);
    console.log('addWebPolls: Processed poll updates');
  }
}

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
    processerHandle = setInterval(processUpdates, 1000);
    polls.forEach((poll) => {
      pollUpdates.push({
        poll,
        userId: poll.userId,
        makePollActive: !!poll.isActive,
        isNew: false,
      });
    });
    submittedJobs = true;
    res.status(200).end();
  }).catch((err) => {
    console.error('addWebPolls: Error getting polls', err);
    res.status(400).end();
  });
};
