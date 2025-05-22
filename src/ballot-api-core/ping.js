const axios = require('axios');
const uuid = require('uuid');
const { Lambda } = require('aws-sdk');

const USER_ID = uuid.v4();
const POLL_ID = Math.random();

const Ping = {
  receiveTwilioSMS: {
    url: '/api/receiveSMS',
    method: 'post',
  },
  receiveTwilioCall: {
    url: '/api/receiveCall',
    method: 'post',
  },
  receiveWebVote: {
    url: '/api/receiveWebVote',
    method: 'post',
  },
  gameVote: {
    url: `/api/voter/vote/${USER_ID}`,
    method: 'post',
  },
  logWebFeedback: {
    url: '/api/logWebFeedback',
    method: 'post',
  },
  sendSMS: {
    url: '/api/sendSMS',
    method: 'post',
  },
  receiveWebVoteCustomerUrl: {
    url: '/poll/vote',
    method: 'post',
  },
  voteFeedback: {
    url: '/api/feedback/vote',
    method: 'put',
  },
  register: {
    url: '/user/signup',
    method: 'post',
  },
  login: {
    url: '/user/signin',
    method: 'post',
  },
  getLeaderboard: {
    url: `/api/user/${USER_ID}/leaderboard`,
    method: 'get',
  },
  getPollSettings: {
    url: '/api/poll/1/settings',
    method: 'get',
  },
  getPollSettingsByAccountName: {
    url: `/api/user/${USER_ID}/poll/active/settings`,
    method: 'get',
  },
  getUserGamingSettings: {
    url: `/api/user/${USER_ID}/game/settings`,
    method: 'get',
  },
  voteAllowed: {
    url: '/api/vote-allowed',
    method: 'post',
  },
  checkPollAccessByWhitelist: {
    url: `/api/poll/${POLL_ID}/whitelist-access`,
    method: 'get',
  },
  getPollResultsById: {
    url: `/api/poll/${POLL_ID}/results`,
    method: 'get'
  },
  getVoterData: {
    url: '/api/voter',
    method: 'get',
  },
};

const invokeLambda = async (name) => {
  try {
    const lambda = new Lambda();
    await lambda
      .invoke({
        FunctionName: `${process.env.SERVICE_NAME}-${name}`,
        Payload: '{}',
      })
      .promise();
  } catch (err) {
    console.error(
      `Failed to invoke lambda: [${name}]. Error: [${JSON.stringify(err)}]`
    );
  }
};

const makeRequest = async (url, method) => {
  const protocol = process.env.VOTING_LINK.includes('localhost') ? 'http' : 'https';
  const fullUrl = `${protocol}://${process.env.VOTING_LINK}${url}`;
  try {
    await axios({
      method,
      url: fullUrl,
    });
    console.log(`Ping successful. ${method}:${fullUrl}`);
  } catch (err) {
    console.error(`Failed to ping. ${method}:${fullUrl}. Error: [${err.message}]`);
    console.error(JSON.stringify((err.response || {}).data));
  }
};

exports.handler = async (event) => {
  const requests = Object.values(Ping).map((item) =>
    makeRequest(item.url, item.method)
  );
  const invocations = Object.keys(Ping).map(invokeLambda);

  await Promise.all([
    ...requests,
    ...invocations,
  ]);
};
