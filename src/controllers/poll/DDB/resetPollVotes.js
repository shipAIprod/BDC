import async from 'async';
import connection from '../../../modules/DDBConnection';

function batchWriteIntoDDB(params, callback) {
  connection.batchWrite(params, (err, data) => {
    callback(err);
  });
}

function executePut(options, callback) {
  let executions = [];
  if (!options.length) {
    return callback(false);
  }
  for (let i = 0; i < options.length; i += 25) {
    executions.push((cb) => {
      batchWriteIntoDDB({
        RequestItems: {
          'poll-votes-logs': options.slice(i, i + 25)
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
}

function collectVotesToReset(pollId, voterData) {
  var voters = [];
  voterData.forEach(function(item) {
    if (item.votes === 0) return;
    voters.push({
      PutRequest: {
        Item: {
          'pollId': {
            "N": pollId.toString()
          },
          "voterId": {
            "S": item.voterId
          },
          "votes": {
            "N": "0"
          }
        }
      }
    });
  });

  return voters;
}

/**
 * Reset votes of voters from poll-votes-logs table
 * @param pollId
 * @param callback
 */
export default (pollId, callback) => {
  var params = {
    TableName: "poll-votes-logs",
    KeyConditionExpression: "pollId = :pollId",
    ExpressionAttributeValues: {
      ":pollId": pollId,
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      console.error("Unable to reset poll vote count. Error:", JSON.stringify(err, null, 2));
      return callback(err);
    } else if (!data.Items.length) {
      return callback(null);
    }
    const votersToReset = collectVotesToReset(pollId, data.Items);

    if (votersToReset.length) {
      executePut(votersToReset, callback);
    } else {
      callback(null);
    }
  });
};
