const ddb = require('./ddb');
const BallotError = require('./BallotError');
const tableName = 'db-cache';

exports.addItem = async ({ cacheId, version = 0, data, ttl = process.env.DB_CACHE_TTL }) => {
  try {
    await ddb.put({
      TableName: tableName,
      Item: {
        cacheId,
        cacheVersion: version,
        data,
        createdAt: Date.now(),
        expires: Math.floor((Date.now() + (ttl * 1000)) / 1000)
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'DB_CACHE_ADD',
      statusCode: 400
    });
  }
};

exports.getData = async ({ cacheId, version = 0 }) => {
  try {
    const {
      Item
    } = await ddb.get({
      TableName: tableName,
      Key: {
        cacheId,
        cacheVersion: version
      }
    }).promise();
    return (Item || {}).data;
  } catch(e) {
    throw new BallotError({
      message: e,
      id: 'DB_CACHE_GET',
      statusCode: 500
    });
  }
};