import async from 'async';
import connection from '../../../modules/DDBConnection';

const batchWriteIntoDDB = (params, callback) => {
  connection.batchWrite(params, (err, data) => {
    callback(err);
  });
};

function getDeleteRequestData(data) {
  let options = [];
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
  return options;
}

function getAddRequestData(poll, data) {
  let options = [];
  for (let index in data) {
    if (!data[index].TWHashtag) continue;
    options.push({
      PutRequest: {
        Item: {
          "hashtag": data[index].TWHashtag,
          "optionId": +data[index].id,
          "pollId": +poll.id,
        }
      }
    });
  }
  return options;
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
}

const removeHelper = (data, callback) => {
  let options = getDeleteRequestData(data);
  executePut(options, callback);
};

const remove = (pollId, isDeletion, callback) => {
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
    removeHelper(data.Items, (err) => {
      if (err) {
        return callback(true);
      }
      callback(false);
    });
  });
};

let add = (poll, callback) => {
  let options = getAddRequestData(poll, poll.poll_questions[0].poll_options);
  executePut(options, callback);
};

/**
 * Add twitter hashtags to active-twitter-polls DDB table on poll activation, if twitter is enabled
 * Remove all items related to the poll from active-twitter-polls on any edit
 * when poll is active and re-add new options/hashtags
 * Do not insert or edit active-twitter-polls if poll is not active
 *
 * @param poll    poll Object
 * @param makePollActive    true if need to activate the poll
 * @param callback          callback function which will be called after execution
 */
function update(poll, makePollActive, callback) {
  function executeAdd() {
    add(poll, (err) => {
      if (err) {
        console.log('Failed to add into active-twitter-polls', err);
        return callback(true);
      }
      callback(null);
    });
  }

  function executeRemove() {
    remove(poll.id, true, (err) => {
      if (err) {
        console.log('Failed to remove active-twitter-polls', err);
        return callback(true);
      }
      if (!!poll.poll_setting.twitterEnabled) {
        return executeAdd();
      }
      callback(null);
    });
  }

  if (makePollActive) {
    if (!!poll.poll_setting.twitterEnabled) {
      return executeAdd();
    }
    executeRemove();
  } else {
    if (!poll.isActive) return callback(null);;
    executeRemove();
  }
}

export default {
  add,
  remove,
  update
}


