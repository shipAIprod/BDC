import Twitter from 'node-twitter-api';

const client = new Twitter({
  consumerKey: process.env.twitterAppKey,
  consumerSecret: process.env.twitterAppSecret,
  callback: process.env.twitterAuthCallback
});

function verifyCredentials(accessToken, accessTokenSecret, callback) {
  client.verifyCredentials(accessToken, accessTokenSecret, function(error, data, response) {
    if (error) {
      callback(null);
    } else {
      callback(data);
    }
  });
}

export default {
  client,
  verifyCredentials
};
