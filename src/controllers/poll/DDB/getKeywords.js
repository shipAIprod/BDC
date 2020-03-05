import connection from '../../../modules/DDBConnection';

export default async function(pollId) {
  if (!pollId || isNaN(Number(pollId))) {
    return null;
  }

  const keywords = await connection.query({
    TableName: "keyword",
    KeyConditionExpression: "pollId = :pollId",
    IndexName: "pollId-index",
    ExpressionAttributeValues: {
      ":pollId": pollId
    }
  }).promise();

  return (keywords && keywords.Items) ? keywords.Items : null;
}
