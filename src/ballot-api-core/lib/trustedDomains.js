const ddb = require('./ddb');
const BallotError = require('./BallotError');

exports.getAll = async () => {
  try {
    const {
      Items: domains
    } = await ddb.scan({
      TableName: 'trusted-domains'
    }).promise();
    return domains;
  } catch(e) {
    throw new BallotError({
      message: e,
      id: 'GET_ALL_TRUSTED_DOMAINS',
      statusCode: 500
    });
  }
};
