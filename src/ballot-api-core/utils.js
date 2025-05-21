const { promisify } = require('util');
const docClient = require('./lib/ddb');
const publishToSNS = require('./publishToSNS');

const getWebPollByPollId = async (pollId) => {
  try {
    const {
      Item: data
    } = await docClient.get({
      TableName: "web-poll",
      Key: {
        pollId
      }
    }).promise();
    return data || null;
  } catch (e) {
    return null;
  }
};

async function getPollByPollId(pollId) {
  const pollData = await docClient.get({
    TableName: 'poll',
    Key: { pollId }
  }).promise();
  return pollData && pollData.Item ? pollData.Item : null;
}

function compare(a, b) {
  if (a.points === b.points && a.avgReactionTimeDelta < b.avgReactionTimeDelta)
    return -1;
  if (a.points < b.points || (a.points === b.points && a.avgReactionTimeDelta > b.avgReactionTimeDelta))
    return 1;
  return 0;
}

async function findUserByEmail(email) {
  const data = await docClient.query({
    TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
    IndexName: 'email',
    KeyConditionExpression: 'email = :email',
    ExpressionAttributeValues: {
      ":email": email
    },
  }).promise();
  if (!data || !data.Items || !data.Items.length) {
      console.log('Unknown user', data);
      return null;
  }
  return data.Items[0];
}

async function findUserByEmailAndAccount(email, accountName) {
  const data = await docClient.query({
    TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
    IndexName: 'email',
    KeyConditionExpression: "email = :email",
    FilterExpression: 'accountName = :accountName',
    ExpressionAttributeValues: {
      ":email": email,
      ":accountName": accountName
    },
  }).promise();
  if (!data || !data.Items || !data.Items.length) {
      console.log('Unknown user', data);
      return null;
  }
  return data.Items[0];
}

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toUTCString();
}

const publishToSNSPromise = promisify(publishToSNS);

module.exports = {
  getWebPollByPollId,
  getPollByPollId,
  compare,
  findUserByEmail,
  daysFromNow,
  publishToSNSPromise,
  findUserByEmailAndAccount
};
