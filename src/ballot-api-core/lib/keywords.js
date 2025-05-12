const docClient = require('./ddb');
const BallotError = require('../lib/BallotError');

exports.getByPollId = async (pollId) => {
  try {
    const { Items: data } = await docClient.query({
      TableName: "keyword",
      KeyConditionExpression: "pollId = :pollId",
      IndexName: "pollId-index",
      ExpressionAttributeValues: {
        ":pollId": +pollId
      }
    }).promise();
    return data || [];
  } catch (error) {
    throw new BallotError({ message: error, id: 'GET_BY_POLL_ID', statusCode: 400 });
  }
};
