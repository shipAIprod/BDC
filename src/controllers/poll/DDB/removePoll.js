import connection from '../../../modules/DDBConnection';

const removePollFromPollTable = (pollId, callback) => {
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

const removePollFromWebPollTable = (pollId, callback) => {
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

const removePollId = (pollId, callback) => {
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

const removePoll = (pollId, callback) => {
  let errorTriggered = false;
  const funcChain = [
    removePollId,
    removePollFromPollTable,
    removePollFromWebPollTable
  ],
  checkErrorResponse = (err) => {
    if(err) {
      callback(err);
      errorTriggered = true;
    }
  };

  funcChain.forEach((operation, i) => {
    if(errorTriggered) return;
    operation(pollId, checkErrorResponse);
  });
  if(!errorTriggered) {
    callback(false);
  }
};

export default removePoll;
