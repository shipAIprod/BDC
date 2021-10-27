import connection from '../../../modules/DDBConnection';

export default function(pollId, source) {
  if (!pollId || isNaN(Number(pollId))) {
    throw new Error('pollId is required');
  }

  return connection.query({
    TableName: 'poll-voters',
    IndexName: 'pollId-index',
    KeyConditionExpression: 'pollId = :pollId and #s = :source',
    ExpressionAttributeNames: {
      '#s': 'source',
    },
    ExpressionAttributeValues: {
      ':pollId': +pollId,
      ':source': source
    },
  }).promise();
}