import connection from '../../../modules/DDBConnection';
import TwitterHashtags from './twitterHashtags';
import getPoll from '../getPoll';
import clients from '../../../api/event/clients';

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
  if (!isDeletion) return callback(false);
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

const notifyClients = (userId, pollId, isDeletion, callback) => {
  if(!userId) return callback(false);
  getPoll.getActiveInfoByUserId(userId, (err, activeInfo) => {
    if (err || !activeInfo || !activeInfo.accountName) {
      return callback(true);
    }

      const payload = isDeletion ?
        (activeInfo.polls.length && { ...activeInfo.polls[0], removedPollId: pollId }) || { removedPollId: pollId } :
        activeInfo.polls.length && activeInfo.polls[0];
    clients.broadcast('/poll', activeInfo.accountName, 'newActive', payload);
    callback(false);
  });
};

const removePoll = ({ pollId, isDeletion, userId }, callback) => {
  let errorTriggered = false;
  const funcChain = [
      removePollId,
      removePollFromPollTable,
      removePollFromWebPollTable,
      TwitterHashtags.remove
    ],
    checkErrorResponse = (err) => {
      if (errorTriggered) return;
      if (err) {
        callback(err);
        errorTriggered = true;
        return;
      }
      respond();
    },
    respond = () => {
      if (--numOperations > 0) return;
      notifyClients(userId, pollId, isDeletion, (err) => {
        callback(false);
      });
    };

  let numOperations = funcChain.length;
  funcChain.forEach((operation, i) => {
    if (errorTriggered) return;
    operation(pollId, isDeletion, checkErrorResponse);
  });

};

export default removePoll;
