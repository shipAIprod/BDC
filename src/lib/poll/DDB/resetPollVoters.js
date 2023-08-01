const Redis = require('redis');
import ddb from '../../../modules/DDBConnection';
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

/**
 * Reset votes of voters from Redis
 * @param pollId
 * @param callback
 */
export default (pollId, callback) => {
  cache.smembers(pollId + '|voters', function(err, replies) {
    if(err) {
      return callback(err);
    }
    replies.push(pollId + '|voters');
    cache.del(replies, function(err) {
      if(err) {
        return callback(err);
      }
      callback(null);
    });
  });
};

const getPollVotersWithSource = async (pollId, source) => {
  const params = {
    TableName: 'poll-voters',
    IndexName: 'pollId-index',
    KeyConditionExpression: 'pollId = :pollId AND #source = :source',
    ExpressionAttributeValues: {
      ':pollId': +pollId,
      ':source': source,
    },
    ExpressionAttributeNames: {
      '#source': 'source'
    }
  };
  const items = [];

  do {
    const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
    items.push(...Items);
    params.ExclusiveStartKey = LastEvaluatedKey;
  } while (params.ExclusiveStartKey);

  return items;
};

const getPollVoters = async (pollId) => {
  const [smsVoters, pollVoters] = await Promise.all([
    getPollVotersWithSource(pollId, 'SMS'),
    getPollVotersWithSource(pollId, 'WEB'),
  ]);

  return [...smsVoters, ...pollVoters];
};

const getFeedbackVotes = async (pollId) => {
  const params = {
    TableName: 'feedback',
    IndexName: 'pollId-receivedTimeStamp-index',
    KeyConditionExpression: 'pollId = :pollId AND receivedTimeStamp > :dTime',
    ExpressionAttributeValues: {
      ':dTime': 0,
      ':pollId': +pollId
    }
  };
  const items = [];

  do {
    const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
    items.push(...Items);
    params.ExclusiveStartKey = LastEvaluatedKey;
  } while (params.ExclusiveStartKey);
  
  return items;
};

/**
 * Delete poll voters
 * @param {number} pollId 
 */

export const deletePollVoters = async (pollId) => {
  const voters = await getPollVoters(pollId);

  while (voters.length) {
    await ddb.delete({
      TableName: 'poll-voters',
      Key: {
        voteId: voters.pop().voteId
      }
    }).promise();
  }
};

export const deleteFeedbackVoters = async (pollId) => {
  const feedbacks = await getFeedbackVotes(pollId);

  while (feedbacks.length) {
    await ddb.delete({
      TableName: 'feedback',
      Key: {
        feedbackId: feedbacks.pop().feedbackId,
      }
    }).promise();
  }
};
