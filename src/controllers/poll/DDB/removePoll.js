import connection from '../../../modules/DDBConnection';
import TwitterHashtags from './twitterHashtags';
import getPoll from '../getPoll';
import clients from '../../../api/event/clients';

const removePollFromPollTable = (pollId) => {
  const params = {
    TableName: 'poll',
    Key: {
      pollId,
    },
  };
  return connection.delete(params).promise();
};

const removePollFromWebPollTable = (pollId, isDeletion) => {
  if (!isDeletion) return false;
  const params = {
    TableName: 'web-poll',
    Key: {
      pollId,
    },
  };
  
  return connection.delete(params).promise();
};

const removePollId = (pollId) => {
  const params = {
    TableName: 'active-poll-ids',
    Key: {
      pollId,
    },
  };

  return connection.delete(params).promise();
};

const notifyClients = (userId, callback) => {
  if (!userId) return callback(false);
  getPoll.getActiveInfoByUserId(userId, (err, activeInfo) => {
    if (err || !activeInfo || !activeInfo.accountName) {
      return callback(true);
    }

    clients.broadcast('/poll', activeInfo.accountName, 'newActive', activeInfo.polls.length && activeInfo.polls[0]);
    callback(false);
  });
};

const notifyClientsAsync = (userId) => {
  return new Promise((resolve, reject) => {
    notifyClients(userId, (err) => err ? reject(err) : resolve());
  });
};

const removePoll = async ({ pollId, isDeletion, userId }) => {
  await Promise.all([
    removePollId(pollId),
    removePollFromPollTable(pollId),
    removePollFromWebPollTable(pollId, isDeletion),
    TwitterHashtags.remove(pollId),
    notifyClientsAsync(userId)
  ]);
};

export default removePoll;
