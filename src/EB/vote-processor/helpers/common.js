const ddb = require('../helpers/DDBConnection');
const Filter = require('bad-words');

const filter = new Filter();

const isUserLevelFeatureEnabled = async (userId, featureName) => {
  const userInfo = await ddb.get({
    TableName: 'user-info',
    Key: {
      'userId': +userId
    }
  }).promise();
  return (userInfo.Item || {})[featureName];
};

const isPollLevelFeatureEnabled = async (pollId, featureName) => {
  const pollInfo = await ddb.get({
    TableName: 'poll',
    Key: {
      'pollId': +pollId
    }
  }).promise();
  return (pollInfo.Item || {})[featureName];
};

const isProfane = async (data) => {
  try {
    const profanityEnabled = (data || {}).pollId !== -1 ?
      await isPollLevelFeatureEnabled(data.pollId, 'profanityFilterEnabled') :
      await isUserLevelFeatureEnabled(data.userId, 'profanityFilterEnabled');
    return profanityEnabled && filter.isProfane(data.feedback);
  } catch (e) {
    console.log('isProfane function failed. Error:', e);
    return false;
  }
};

const isAnonymous = async (data) => {
  try {
    return ((data || {}).pollId !== -1 ?
      await isPollLevelFeatureEnabled(data.pollId, 'anonymityEnabled') :
      await isUserLevelFeatureEnabled(data.userId, 'anonymityEnabled'));
  } catch (e) {
    console.log('isAnonymous function failed. Error:', e);
    return false;
  }
};

module.exports = {
  isUserLevelFeatureEnabled,
  isPollLevelFeatureEnabled,
  isProfane,
  isAnonymous
};