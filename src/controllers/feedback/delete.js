import connection from '../../modules/DDBConnection';
import * as getFeedback from '../../controllers/feedback/get';
import clients from '../../api/event/clients';

const formBatches = (data) => {
  const batchItemLimit = 25;
  const batches = [];
  while(data.length) {
    batches.push({
      RequestItems: {
        feedback: data.splice(0, batchItemLimit)
        .map((item) => ({
          DeleteRequest: {
            Key: {
              feedbackId: item.feedbackId
            }
          }
        }))
      }
    });
  }
  return batches;
};

const batchWrite = async (req) => await connection.batchWrite(req).promise().catch();

const batchProcess = async (batches, state, accountName, pollId) => {
  const batch = batches.pop();
  if (!batch) {
    if (state === 'all') {
      accountName && clients.broadcast('/user', accountName, 'feedback', {
        delta: true,
        set: [{ action: 'reset' }]
      });
      pollId && pollId !== -1 && clients.broadcast('/poll', pollId, 'feedback', {
        delta: true,
        set: [{ action: 'reset' }]
      });
    }

    return;
  }
  await batchWrite(batch);
  setTimeout(() => batchProcess(batches, state, accountName, pollId), 100);
};

const deleteFeedback = ({ pollId, userId, state, accountName = null }, cb) => {
  const properties = { includedStates: ['archived', 'profane'] };
  if (state !== 'all') {
    properties.selected = state;
  }
  // @todo: Migrate to SLS
  getFeedback.list({
    pollId,
    order: 'latest',
    limit: -1,
    userId,
    properties
  }, (err, data) => {
    if (err) {
      console.log('Failed to get Feedback list to delete', err);
      return cb(err);
    }
    if(!data || !data.length) {
      return cb(null, {
        state: 'noFeedback'
      });
    }
    batchProcess(formBatches(data), state, accountName, pollId);
    cb(null, {
      state: 'processing'
    });
  });
};

const forPoll = ({ pollId, state }, cb) => {
  deleteFeedback({ pollId, state }, cb);
};

const forUser = ({ userId, state, accountName }, cb) =>
  userId && deleteFeedback({ pollId: -1, state, userId, accountName }, cb);

export default {
  forPoll,
  forUser
};
