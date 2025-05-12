const { jwt: { AccessToken } } = require('twilio');
const VideoGrant = AccessToken.VideoGrant;

const getToken = (id) => {
  const token = new AccessToken(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_VIDEO_CHAT_SID,
    process.env.TWILIO_VIDEO_CHAT_SECRET,
    { ttl: 14400 }
  );
  token.identity = id;

  const grant = new VideoGrant();
  token.addGrant(grant);
  return token.toJwt();
};

module.exports = {
  getToken
};
