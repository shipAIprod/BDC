import connection from '../../../modules/DDBConnection';

const getKeywordForUser = (userId) =>
  connection.scan({
    TableName: 'keyword',
    FilterExpression: '#userId = :userId',
    ExpressionAttributeNames: {
      '#userId': 'userId'
    },
    ExpressionAttributeValues: {
      ':userId': +userId
    }
  }).promise();

export default async (req, res, next) => {
  try {
    const { userId } = req.params;
    const keywords = await getKeywordForUser(userId);
    const letter = keywords.Items ? keywords.Items[0].keyword.slice(0, -1) : '';
    res.json({ userId, letter });
  } catch (error) {
    error.status = 400;
    next(error);
  }
}