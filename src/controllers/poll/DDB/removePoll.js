import connection from '../../../modules/DDBConnection';

let removePollFromPollTable = (pollId, successClb, errorClb) => {
  let params = {
    TableName: "poll",
    Key:{
      "pollId": pollId,
    },
  };
  connection.delete(params, function(err, data) {
    if (err) {
      typeof errorClb === 'function' && errorClb();
      console.log('error while removing the poll from poll', err);
    } else {
      typeof successClb === 'function' && successClb();
    }
  });
};

let removePollId = (pollId, successClb, errorClb) => {
  let params = {
    TableName: "active-poll-ids",
    Key:{
      "pollId": pollId,
    },
  };
  connection.delete(params, function(err, data) {
    if (err) {
      typeof errorClb === 'function' && errorClb();
      console.log('error while removing the poll from active-poll-ids table', err);
    } else {
      removePollFromPollTable(pollId, successClb, errorClb)
    }
  });

};

export default removePollId;

