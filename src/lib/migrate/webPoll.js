import { sequelize } from '../../lib/database';
import BallotError from '../../lib/errors/BallotError';
import PollSettings from '../../models/poll_settings';
import WebPoll from '../../models/web_poll';

let submittedJobs = false;
const webPollUpdates = [];
const processLimit = {
  local: 10,
  staging: 40,
  preprod: 40,
  prod: 100,
};
let processerHandle;

async function processUpdates() {
  let i = 0;
  while (webPollUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
    const updateParams = webPollUpdates.pop();
    try {
      await sequelize.transaction(async (t) => {
        const [affectedCount] = await WebPoll.update(
          { keywordsEnabled: updateParams.keywordsEnabled },
          {
            where: { pollId: updateParams.pollId },
            transaction: t,
          }
        );

        if (affectedCount > 0) {
          const updatedPoll = await WebPoll.findByPk(updateParams.pollId, {
            transaction: t,
          });
          return updatedPoll;
        }
      });
    } catch (err) {
      console.error('Unable to add keywordsEnabled', err);
    }
  }
  console.log('Polls remaining: Remaining', webPollUpdates.length);
  if (submittedJobs && !webPollUpdates.length) {
    clearInterval(processerHandle);
    console.log('Processed poll updates');
  }
}

const getPolls = async () => {
  try {
    return await PollSettings.findAll({
      where: {
        keywordsEnabled: true,
      },
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_POLLS', statusCode: 500 });
  }
};

const insertKeywordsEnabled = (polls) => {
  polls.forEach(async (poll) => {
    if (poll.pollId) {
      const params = {
        pollId: +poll.pollId,
        keywordsEnabled: poll.keywordsEnabled,
      };
      webPollUpdates.push(params);
    }
  });
};

export const setKeywordEnabled = async () => {
  try {
    const polls = await getPolls();
    if (!polls) {
      throw new Error('No poll with keywordsEnabled');
    }
    processerHandle = setInterval(processUpdates, 250);
    insertKeywordsEnabled(polls);
    submittedJobs = true;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'MIGRATION_SET_KEYWORDS_ENABLED',
      statusCode: 500,
    });
  }
};
