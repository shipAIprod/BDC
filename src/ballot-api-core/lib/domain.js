const request = require('axios');
const ddb = require('./ddb');
const BallotError = require('./BallotError');

const TABLE_NAME = 'uptime-domains';

const hit = async ({ url, method = 'get' }) => {
  try {
    const {
      status
    } = await request[method](url);
    return status;
  } catch (e) {
    return e.response.status;
  }
};

const getAll = async () => {
  try {
    const {
      Items: domains
    } = await ddb.scan({
      TableName: TABLE_NAME
    }).promise();
    return domains;
  } catch(e) {
    throw new BallotError({
      message: e,
      id: 'GET_ALL_DOMAINS',
      statusCode: 500
    });
  }
};

const updateStatus = async ({ url, httpStatus }) => {
  try {
    await ddb.update({
      TableName: TABLE_NAME,
      Key: {
        url
      },
      UpdateExpression: 'SET httpStatus = :status, requestDateTime = :requestDateTime',
      ExpressionAttributeValues: {
        ':status': httpStatus,
        ':requestDateTime': new Date().toUTCString()
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SAVE_DOMAIN_STATUS',
      statusCode: 500
    });
  }
};

module.exports = {
  hit,
  getAll,
  updateStatus
};