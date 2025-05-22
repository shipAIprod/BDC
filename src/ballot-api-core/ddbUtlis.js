const BallotError = require('./lib/BallotError');
const ddb = require('./lib/ddb');

const getItems = async (params) => {
  try {
    return await ddb.query(params).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ITEMS',
      statusCode: 500
    });
  }
};

const scanItems = async (params) => {
  try {
    return await ddb.scan(params).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SCAN_ITEMS',
      statusCode: 500
    });
  }
};

exports.collectDDBItems = async({ params, limit, scan }) => {
  let pool = [];
  do {
    const {
      LastEvaluatedKey: lastKey,
      Items: items
    } = scan ? await scanItems(params) : await getItems(params);
    if (lastKey) {
      params.ExclusiveStartKey = lastKey;
    } else {
      delete params.ExclusiveStartKey;
    }
    pool = pool.concat(items);
    if (limit !== -1 && pool.length > limit) {
      pool = pool.slice(0, limit);
    }
  } while (pool.length !== limit && params.ExclusiveStartKey);
  return pool;
};
