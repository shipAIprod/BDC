import connection from '../../modules/DDBConnection';
import * as getFeedback from '../../controllers/feedback/get';

export const state = (userId, feedbackId, newState) => new Promise((resolve, reject) => {
  const additionalUpdateExpression = newState === 'starred' ? ', #starredTimeStamp = :starredTimeStamp' : '';
  const params = {
    TableName: "feedback",
    Key: {
      "feedbackId": feedbackId
    },
    UpdateExpression: `set #state = :state ${additionalUpdateExpression}`,
    ConditionExpression: "userId = :userId",
    ExpressionAttributeNames: {
      "#state": "state"
    },
    ExpressionAttributeValues: {
      ":state": newState,
      ":userId": +userId
    },
    ReturnValues: "ALL_NEW"
  };

  if (newState === 'starred') {
    params.ExpressionAttributeNames["#starredTimeStamp"] = 'starredTimeStamp';
    params.ExpressionAttributeValues[":starredTimeStamp"] = +(new Date());
  }

  connection.update(params, function(err, data) {
    if (err) {
      return reject(err);
    }
    resolve();
  });
});

const archiveFeedback = ({ pollId, userId, newState }, cb) => {
  getFeedback.list({
    pollId,
    order: 'latest',
    limit: -1,
    userId,
    properties: {}
  }, async (err, data) => {
    if (err) {
      console.log('Failed to get Feedback list to delete', err);
      return cb(err);
    }
    if (!data || !data.length) {
      return cb(null, {
        state: 'noFeedback'
      });
    }
    for (let i = 0; i < data.length; i++) {
      try {
        await state(
          userId,
          data[i].feedbackId,
          'archived'
        );
        cb(null, true);
      } catch (err) {
        cb(err);
      }
    }
    cb(null, {
      state: 'processing'
    });
  });
};

export const forUser = ({ userId, state }, cb) => {
  (userId) && archiveFeedback({ pollId: -1, state, userId }, cb);
};
