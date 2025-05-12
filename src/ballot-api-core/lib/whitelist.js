const ddb = require('./ddb');
const BallotError = require('./BallotError');
const jwt = require('jsonwebtoken');

exports.getById = async (id) => {
  try {
    const { Items:  [ whitelist ] }  = await ddb.query({
    TableName: 'whitelist',
      KeyConditionExpression: 'id = :id',
      IndexName: 'whitelist-id-index',
      ExpressionAttributeValues: {
        ':id': id
      }
    }).promise();
    return whitelist;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_WHITELIST' });
  }
};

exports.parseToken = async (token) => {
  if (!token) {
    return;
  }
  const decode = jwt.verify(token, 'secret');
  return decode;
}