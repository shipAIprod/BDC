import async from 'async';
import connection from '../../../modules/DDBConnection';

const batchWriteIntoDDB = (params, callback) => {
  connection.batchWrite(params, (err, data) => {
    callback(err);
  });
};

const putTwitterHashtags = (data, callback) => {
  let options = [],
      executions = [];
  for (let index in data) {
    if(!data[index].hashtag) continue;
    options.push({
      DeleteRequest: {
        Key: {
          "hashtag": data[index].hashtag,
          "optionId": +data[index].optionId
        }
      }
    });
  }
  if(!options.length) {
    return callback(false);
  }
  for(let i = 0; i < options.length; i += 25) {
    executions.push((cb) => {
      batchWriteIntoDDB({
        RequestItems: {
          'active-twitter-polls': options.slice(i, i + 25)
        }
      }, (err) => {
        if(err) {
          return cb(err);
        }
        cb(false);
      });
    });
  }

  async.parallel(executions, (err, results) => {
    callback(err);
  });
};

const removeTwitterHashtags = (pollId, isDeletion, callback) => {
  const params = {
    TableName: "active-twitter-polls",
    IndexName: "pollId-index",
    KeyConditionExpression: "pollId = :pollId",
    ExpressionAttributeValues: {
      ":pollId": +pollId,
    }
  };
  connection.query(params, (err, data) => {
    if(err) {
      return callback(true);
    } else if(!data || !data.Items) {
      return callback(false);
    }
    putTwitterHashtags(data.Items, (err) => {
      if(err) {
        return callback(true);
      }
      callback(false);
    });
  });
};

const removePollFromPollTable = (pollId, isDeletion, callback) => {
  const params = {
    TableName: 'poll',
    Key: {
      pollId,
    },
  };
  connection.delete(params, (err, data) => {
    if (err) {
      console.log('error while removing the poll from poll', err);
      return callback(err);
    }
    callback(false);
  });
};

const removePollFromWebPollTable = (pollId, isDeletion, callback) => {
  if(!isDeletion) return;
  const params = {
    TableName: 'web-poll',
    Key: {
      pollId,
    },
  };
  connection.delete(params, (err, data) => {
    if (err) {
      console.log('error while removing the poll from web-poll', err);
      return callback(err);
    }
    callback(false);
  });
};

const removePollId = (pollId, isDeletion, callback) => {
  const params = {
    TableName: 'active-poll-ids',
    Key: {
      pollId,
    },
  };
  connection.delete(params, (err, data) => {
    if (err) {
      console.log('error while removing the poll from active-poll-ids table', err);
      return callback(err);
    }
    callback(false);
  });
};

const removePoll = (pollId, isDeletion, callback) => {
  let errorTriggered = false;
  const funcChain = [
    removePollId,
    removePollFromPollTable,
    removePollFromWebPollTable,
    removeTwitterHashtags
  ],
  checkErrorResponse = (err) => {
    if(err) {
      callback(err);
      errorTriggered = true;
    }
  };

  funcChain.forEach((operation, i) => {
    if(errorTriggered) return;
    operation(pollId, isDeletion, checkErrorResponse);
  });
  if(!errorTriggered) {
    callback(false);
  }
};

export default removePoll;
