import connection from '../../../modules/DDBConnection';

const getKeywords = (pollId) =>
  connection.query({
    TableName: 'keyword',
    IndexName: 'pollId-index',
    KeyConditionExpression: 'pollId = :pollId',
    ExpressionAttributeValues: {
      ':pollId': +pollId,
    }
  }).promise();

export default async (req, res, next) => {
  try {
    const pollId = +req.query.pollId;
    const keywords = await getKeywords(pollId);
    const itemsArray = [];
    if (!keywords.Items.length) return res.json({ pollId });
    keywords.Items.map(item => itemsArray.push({
      DeleteRequest: {
        Key : {
          'pollId': item.pollId,
          'keyword': item.keyword
        }
      }
    }));

    await connection.batchWrite({
      RequestItems : {
        'keyword' : itemsArray
      }
    }).promise();
    res.json({ pollId });
  } catch (error) {
    error.status = 400;
    next(error);
  }
}
