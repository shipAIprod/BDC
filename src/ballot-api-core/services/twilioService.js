import twilio from 'twilio';

const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;

const client = twilio(twilioAccountSid, twilioAuthToken);

export const sendSMS = (from, to, message) =>
  client.messages.create({
    from,
    to,
    body: message,
  });

export const sendSMSWithMessagingService = (messagingServiceSid, to, message) =>
  client.messages.create({
    messagingServiceSid,
    to,
    body: message,
  });

export const validateTwilioAuth = (event, twilioApiUrl) => {
  console.log('validateTwilioAuth', event.headers['x-twilio-signature'], twilioApiUrl, event.body);
  return twilio.validateRequest(
    twilioAuthToken,
    event.headers['x-twilio-signature'],
    twilioApiUrl,
    event.body,
  );
};
