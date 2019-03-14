import connection from '../../modules/DDBConnection';
import * as getFeedback from '../../controllers/feedback/get';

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

const batchProcess = async (batches) => {
  const batch = batches.pop();
  if(!batch) return;
  await batchWrite(batch);
  setTimeout(() => batchProcess(batches), 100);
}

const forPoll = ({ pollId, state }, cb) => {
  getFeedback.list({
    pollId,
    order: 'latest',
    limit: -1,
    properties: {
      selected: state
    }
  }, (err, data) => {
    if(err) {
      console.log('Failed to delete feedback forPoll', err);
      return cb(err);
    }
    if(!data || !data.length) {
      return cb(null, {
        state: 'noFeedback'
      });
    }
    console.log('forPoll', data.length);
    //batchProcess(formBatches(data));
    cb(null, {
      state: 'processing'
    });
  });
};

export default {
  forPoll
};