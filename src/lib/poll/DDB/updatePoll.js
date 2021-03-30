import connection from '../../../modules/DDBConnection';

const textReply = async function(pollId, textReply = '') {
  if (!pollId || isNaN(Number(pollId))) {
    return false;
  }

  return await connection.update({
    Key: {
      pollId: +pollId,
    },
    TableName: 'poll',
    UpdateExpression: 'set textReply = :textReply',
    ExpressionAttributeValues: {
      ':textReply': textReply,
    },
    ReturnValues: 'ALL_NEW',
  }).promise();
}

export default {
  textReply
};