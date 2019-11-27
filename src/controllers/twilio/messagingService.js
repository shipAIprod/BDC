import twilio from 'twilio';

import twilioController from "./controller";
import Plan from "../../models/plan";
import UserSettings from "../../models/user_settings";
import User from '../../models/user';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = new twilio(accountSid, authToken);

const buyRandomPhoneNumber = (phoneNumber, email, isTest = false) =>
  new Promise((resolve, reject) => {
    twilioController.buyPhoneNumber({
      phoneNumber: phoneNumber,
      email: email,
      isTest
    }, (phoneSID) => {
      resolve(phoneSID);
    }, (error) => {
      reject(`Could not buy a random phone number ${error}`);
    });
  });

const createMessagingService = (email) =>
  client.messaging.services.create({
    friendlyName: `Ballot - ${email}`,
    inboundRequestUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveSMS`,
    stickySender: true
  });

const addPhoneNumber = (serviceSid, phoneSid) =>
  client.messaging.services(serviceSid)
  .phoneNumbers
  .create({ phoneNumberSid: phoneSid });

const addAccountPhoneNumber = async (serviceSid, phoneSid) =>
  await addPhoneNumber(serviceSid, phoneSid);

const getAreaCode = (phoneNumber, countryCode) =>
  countryCode === 'GB' ? phoneNumber.substring(0, 4) : phoneNumber.substring(0, 3);

const getRandomPhoneNumbers = (areaCode, countryCode, phoneNumberCount) =>
  new Promise((resolve) => {
    twilioController.getPhoneNumbersByAreaCode(areaCode, countryCode, phoneNumberCount, (phoneList) => {
      if (phoneList.length) {
        resolve(phoneList);
      } else {
        twilioController.getPhoneNumbersByAreaCode(null, countryCode, phoneNumberCount, (phoneList) => {
          resolve(phoneList);
        });
      }
    });
  });

const addPhoneNumbersToService = async (data) => {
  const { phoneNumber, countryCode, phoneNumberCount, email, serviceSid } = data;
  const areaCode = getAreaCode('' + phoneNumber, countryCode);
  const randomPhoneNumbers = await getRandomPhoneNumbers(areaCode, countryCode, +phoneNumberCount);
  return Promise.all(randomPhoneNumbers.map(async (randomPhoneNumber, i) => {
    const phoneSid = await buyRandomPhoneNumber(randomPhoneNumber.number, `${email} - ${i + 1}`);
    await addPhoneNumber(serviceSid, phoneSid);
  }));
};

const getUserData = async (userId) => {
  try {
    const user = await User.findOne({
      where: {
        userId
      },
      include: [ UserSettings ]
    });
    const { email, phoneNumber, countryCode, user_setting: {phoneSID, messagingSid} } = user;
    return { email, phoneNumber, countryCode, phoneSID, messagingSid };
  } catch (error) {
    console.log('Failed to get User data');
    return {};
  }
};

const fetchMessagingService = async (serviceSid) =>
  await client.messaging.services(serviceSid)
    .fetch();

const removeService = (serviceSid) =>
  client.messaging.services(serviceSid)
  .remove();

const getMessagingServicePhoneNumbers = async (serviceSid) =>
  await client.messaging.services(serviceSid)
    .phoneNumbers
    .list({limit: 20});

const getPhoneNumberCountForPlan = async (planId) =>
  (await Plan.findOne({
    where: {
      id: planId
    }
  })).phoneNumberCount;

const removePhoneNumber = (serviceSid, phoneSid) =>
  client.messaging.services(serviceSid)
    .phoneNumbers(phoneSid)
    .remove()
    .then((phoneNumber) => twilioController.removePhoneNumber(phoneSid));

const removeServicePhoneNumbers = async (serviceSid, mainPhoneSid) => {
  const phoneNumbers = await getMessagingServicePhoneNumbers(serviceSid);
  return Promise.all(phoneNumbers.map(async (phoneNumber) =>
    mainPhoneSid !== phoneNumber.sid && await removePhoneNumber(serviceSid, phoneNumber.sid)
  ));
};

export default {
  getUserData,
  addPhoneNumbersToService,
  createMessagingService,
  addAccountPhoneNumber,
  getMessagingServicePhoneNumbers,
  fetchMessagingService,
  removePhoneNumber,
  removeServicePhoneNumbers,
  removeService
}
