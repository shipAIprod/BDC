import connection from '../../../modules/DDBConnection';

export default async (req, res, next) => {
  try {
    const { keyword, pollId, optionId, optionText, userId } = req.body;
    await connection.put({
      Item: {
        keyword,
        pollId,
        optionId,
        optionText,
        userId
      },
      'TableName': 'keyword'
    }).promise();
    res.json({ keyword, pollId, optionId, optionText, userId });
  } catch (error) {
    next(error);
  }
}