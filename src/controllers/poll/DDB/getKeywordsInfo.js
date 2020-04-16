import connection from '../../../modules/DDBConnection';

const getKeywordsInfo = async (pollId) => {
  if (!pollId || isNaN(Number(pollId))) {
    return null;
  }
  try {
    const keywords = await connection.query({
      TableName: "keyword",
      KeyConditionExpression: "pollId = :pollId",
      IndexName: "pollId-index",
      ExpressionAttributeValues: {
        ":pollId": pollId
      }
    }).promise();
    return (keywords || {}).Items || null;
  } catch (error) {
    return null;
  }
};

export default getKeywordsInfo;
