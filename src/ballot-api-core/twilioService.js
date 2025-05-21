const twilio = require('twilio');
const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;

const client = twilio(twilioAccountSid, twilioAuthToken);

exports.sendSMS = (from, to, message) =>
  client.messages
    .create({
      from,
      to,
      body: message
    });

exports.sendSMSWithMessagingService = (messagingServiceSid, to, message) =>
  client.messages
    .create({
      messagingServiceSid,
      to,
      body: message
    });

exports.validateTwilioAuth = (event, twilioApiUrl) => {
  console.log('validateTwilioAuth', event.headers['X-Twilio-Signature'], twilioApiUrl, event.body);
  return twilio.validateRequest(twilioAuthToken, event.headers['X-Twilio-Signature'], twilioApiUrl, event.body);
};
