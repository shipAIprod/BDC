const Filter = require('bad-words');

const ddb = require('../helpers/DDBConnection');
const BallotError = require('../lib/BallotError');

const filter = new Filter();
filter.removeWords('god');

const isUserLevelFeatureEnabled = async (userId, featureName) => {
  try {
    const userInfo = await ddb.get({
      TableName: 'user-info',
      Key: {
        'userId': +userId
      }
    }).promise();
    return (userInfo.Item || {})[featureName];
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'IS_USER_LEVEL_FEATURE_ENABLED',
      statusCode: 500
    });
  }
};

const isPollLevelFeatureEnabled = async (pollId, featureName) => {
  try {
    const pollInfo = await ddb.get({
      TableName: 'poll',
      Key: {
        'pollId': +pollId
      }
    }).promise();
    return (pollInfo.Item || {})[featureName];
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'IS_POLL_LEVEL_FEATURE_ENABLED',
      statusCode: 500
    });
  }
};

const isProfane = async ({ pollId = -1, userId, feedback }) => {
  try {
    const profanityEnabled = pollId !== -1 ?
      await isPollLevelFeatureEnabled(pollId, 'profanityFilterEnabled') :
      await isUserLevelFeatureEnabled(userId, 'profanityFilterEnabled');
    return profanityEnabled && filter.isProfane(feedback);
  } catch (err) {
    console.log('isProfane function failed. Error:', err);
    return false;
  }
};

const isAnonymous = async ({ pollId = -1, userId }) => {
  try {
    return (pollId !== -1 ?
      await isPollLevelFeatureEnabled(pollId, 'anonymityEnabled') :
      await isUserLevelFeatureEnabled(userId, 'anonymityEnabled'));
  } catch (err) {
    console.log('isAnonymous function failed. Error:', err);
    return false;
  }
};

module.exports = {
  isProfane,
  isAnonymous
};