const PubNub = require('pubnub');

const pubnub = (uuid = 'excitem') => new PubNub({
  publishKey: process.env.PUBNUB_PUBLISH_KEY,
  subscribeKey: process.env.PUBNUB_SUBSCRIBE_KEY,
  uuid
});

module.exports = pubnub;
