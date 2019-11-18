import twilioController from "./controller";
import twilio from 'twilio';
import userSettings from '../user/settings';
import Plan from "../../models/plan";
import UserSettings from "../../models/user_settings";
import request from 'request-promise-native';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
// const addressSid = process.env.TWILIO_ADDRESS_SID;
const client = new twilio(accountSid, authToken);

const buyRandomPhoneNumber = async (phoneNumber, email, isTest = false) => {
  await twilioController.buyPhoneNumber({
    phoneNumber: phoneNumber,
    email: email,
    isTest
  }, (phoneSID) => {
    return phoneSID;
  }, (error) => throw new Error(`Could not buy a random phone number ${error}`));
};

const createMessagingService = async (email) =>
  await client.messaging.services.create({
    friendlyName: `Ballot - ${email}`,
    inboundRequestUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveSMS`,
    stickySender: true,
    // @todo fallbackUrl - error handler
  });

const addPhoneNumber = async (serviceSid, phoneSid) =>
  await client.messaging.services(serviceSid)
    .phoneNumbers
    .create({ phoneNumberSid: phoneSid });
    //.then(phone_number => console.log(phone_number.sid));


const addAccountPhoneNumber = async (serviceSid, phoneSid) => {
  await addPhoneNumber(serviceSid, phoneSid);
};

export const createMessagingServiceWithPhoneNumbers = async (req, res, userId, email, phoneSid, phoneNumberCount) => {
  userId, email, phoneSid, phoneNumberCount
  try {
    const service = await createMessagingService(email);
    if (!service.sid) return;
    await userSettings.updateMessagingServiceSid(userId, service.sid);
    await addAccountPhoneNumber(service.sid, phoneSid);
    for (let i = 1; i <= phoneNumberCount; i++) {
      const randomPhoneNumber = '12123124124'; // @todo fix this
      const phoneSid = await buyRandomPhoneNumber(randomPhoneNumber, `${email}-${i}`);
      await addPhoneNumber(service.sid, phoneSid);
    }
  } catch (error) {
    console.log('Error while creating a messaging service', error);
  }
};

const fetchMessagingService = async (serviceSid) =>
  await client.messaging.services(serviceSid)
    .fetch();
    // .then(service => console.log(service.friendlyName));

export const removeMessagingService = (serviceSid) => {
  client.messaging.services(serviceSid)
    .remove()
    .then(service => console.log(service.sid));
};

export const deletePhoneNumber = (req, res) => {
  const { serviceSid, phoneSid } = req.body;
  client.messaging.services(serviceSid)
    .phoneNumbers(phoneSid)
    .remove()
    .then(phoneNumber => res.send({ phoneSid: phoneNumber.sid }))
    .catch(error => res.status(400).json({ error: 'Failed to remove phone number from messaging service' }));
};

export const getPhoneNumberCountForPlan = async (planId) =>
  (await Plan.findOne({
    where: {
      id: planId
    }
  })).phoneNumberCount;

const getMessagingServicePhoneNumbers = async (serviceSid) =>
  await client.messaging.services(serviceSid)
    .phoneNumbers
    .list({limit: 20});
  // .then(phoneNumbers => phoneNumbers.forEach(p => console.log(p.sid)));

export const getMessagingService = async (req, res, next) => {
  const { userId } = req.body;
  try {
    const serviceSid = (await UserSettings.findOne({
      where: {
        userId
      }
    })).messagingSid;
    const service = await fetchMessagingService(serviceSid);
    const phoneNumbers = await getMessagingServicePhoneNumbers(serviceSid);
    res.send({
      sid: serviceSid,
      friendlyName: service.friendly_name,
      phoneNumbers
    });
  } catch (error) {
    console.log('Failed to get messaging service', error);
    res.status(400).json({ error: 'Failed to get messaging service' });
  }
};
