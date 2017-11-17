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
    if (!data[index].hashtag) continue;
    options.push({
      DeleteRequest: {
        Key: {
          "hashtag": data[index].hashtag,
          "optionId": +data[index].optionId
        }
      }
    });
  }
  if (!options.length) {
    return callback(false);
  }
  for (let i = 0; i < options.length; i += 25) {
    executions.push((cb) => {
      batchWriteIntoDDB({
        RequestItems: {
          'active-twitter-polls': options.slice(i, i + 25)
        }
      }, (err) => {
        if (err) {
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
    if (err) {
      return callback(true);
    } else if (!data || !data.Items) {
      return callback(false);
    }
    putTwitterHashtags(data.Items, (err) => {
      if (err) {
        return callback(true);
      }
      callback(false);
    });
  });
};

export default removeTwitterHashtags;
