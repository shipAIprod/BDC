import connection from '../../../modules/DDBConnection';
import TwitterHashtags from './twitterHashtags';
import * as get from '../get';
import clients from '../../../api/event/clients';
import BallotError from '../../../lib/errors/BallotError';

const removePollFromPollTable = async (pollId) => {
  try {
    const params = {
      TableName: 'poll',
      Key: {
        pollId: +pollId
      }
    };
    return await connection.delete(params).promise();
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_POLL_FROM_POLL_TABLE', message: err });
  }
};

const removePollFromWebPollTable = async (pollId, isDeletion) => {
  try {
    if (!isDeletion) return false;
    const params = {
      TableName: 'web-poll',
      Key: {
        pollId: +pollId
      }
    };
    
    return await connection.delete(params).promise();
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_POLL_FROM_WEB_TABLE', message: err });
  }
};

const removePollId = async (pollId) => {
  try {
    const params = {
      TableName: 'active-poll-ids',
      Key: {
        pollId: +pollId
      }
    };
  
    return await connection.delete(params).promise();
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_POLL_ID', message: err });
  }
};

const notifyClients = async (userId, pollId) => {
  if (!userId || !pollId) return;

  const activePoll = await get.getActiveInfoByUserId(userId);
  await clients.broadcast('/poll', activePoll.accountName, 'newActive', { removedPollId: +pollId });
};

const removePoll = ({ pollId, isDeletion, userId }) => {
  return Promise.all([
    removePollId(pollId),
    removePollFromPollTable(pollId),
    removePollFromWebPollTable(pollId, isDeletion),
    TwitterHashtags.remove(pollId),
    notifyClients(userId, pollId)
  ]);
};

export default removePoll;
