const ddb = require('./ddb');
const BallotError = require('./BallotError');
const TableName = 'poll-voters';

exports.getVoteEntry = async ({ voterId, pollId }) => {
  try {
    const {
      Items: vote
    } = await ddb.query({
      TableName,
      IndexName: 'pollId-voterId-index',
      KeyConditionExpression: 'voterId = :voterId and pollId = :pollId',
      ExpressionAttributeValues: {
        ':pollId': pollId,
        ':voterId': voterId
      }
    }).promise();
    return (vote || []);
  } catch (e) {
    throw new BallotError({
      id: 'GET_VOTE_ENTRY',
      message: e,
      statusCode: 500
    });
  }
};

/**
 * Get poll votes count
 * @param {Object} param
 * @param {String} param.voterId
 * @param {Number} param.pollId
 * @param {'SMS'|'WEB'=} param.source
 * @returns 
 */
exports.getPollVotesCount = async ({ voterId, pollId, source = 'SMS' }) => {
  try {
    let ExclusiveStartKey;
    let total = 0;
    do {
      const { Count = 0, LastEvaluatedKey } = await ddb.query({
        TableName,
        IndexName: 'pollId-index',
        Select: 'COUNT',
        FilterExpression: 'voterId = :voterId',
        KeyConditionExpression: 'pollId = :pollId AND #source = :source',
        ExpressionAttributeValues: {
          ':pollId': +pollId,
          ':source': source,
          ':voterId': voterId
        },
        ExpressionAttributeNames: {
          '#source': 'source'
        },
        ExclusiveStartKey
      }).promise();

      total += Count;
      ExclusiveStartKey = LastEvaluatedKey;
    } while (ExclusiveStartKey);
    
    return total;
  } catch (e) {
    throw new BallotError({
      id: 'GET_POLL_VOTES_COUNT',
      message: e,
      statusCode: 500
    });
  }
};
