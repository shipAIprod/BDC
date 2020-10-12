import connection from '../../modules/DDBConnection';
import * as getFeedback from '../../controllers/feedback/get';
import clients from "../../api/event/clients";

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
    const { Attributes: feedback } = data;
    resolve(feedback);
  });
});

export const archiveAll = ({ userId, pollId, accountName = null }) => new Promise((resolve, reject) => {
  getFeedback.list({
    pollId,
    order: 'latest',
    limit: -1,
    userId,
    properties: {}
  }, (err, data) => {
    if (err) {
      return reject(err);
    }
    if (!data || !data.length) {
      return resolve({
        state: 'noFeedback'
      });
    }
    try {
      for (let i = 0; i < data.length; i++) {
        state(
          userId,
          data[i].feedbackId,
          'archived'
        );
      }
    } catch (e) {
      reject(e);
    }
    accountName && clients.broadcast('/user', accountName, 'feedback', {
      delta: true,
      set: [{ action: 'reset' }]
    });
    resolve({
      state: 'processing'
    });
  });
});
