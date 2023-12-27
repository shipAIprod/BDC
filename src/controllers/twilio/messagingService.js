import twilio from 'twilio';

import twilioController from './controller';
import Plan from '../../models/plan';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const mainMessagingServiceSID = process.env.TWILIO_MESSAGING_SID;
const client = new twilio(accountSid, authToken);

const buyPhoneNumber = async (phoneNumber, email, isTest = false) => {
  try {
    return await twilioController.buyPhoneNumber({
      phoneNumber: phoneNumber,
      email: email,
      isTest
    });
  } catch (e) {
    throw new Error(`Could not buy a random phone number ${e}`);
  }
};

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

const addAccountPhoneNumber = (serviceSid, phoneSid) =>
  addPhoneNumber(serviceSid, phoneSid);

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
    const phoneSid = await buyPhoneNumber(randomPhoneNumber.number, `${email} - ${i + 1}`);
    await addPhoneNumber(serviceSid, phoneSid);
    await addPhoneNumber(mainMessagingServiceSID, phoneSid);
  }));
};

const fetchMessagingService = (serviceSid) =>
  client.messaging.services(serviceSid)
    .fetch();

const removeService = (serviceSid) =>
  client.messaging.services(serviceSid)
  .remove();

const getMessagingServicePhoneNumbers = (serviceSid) =>
  client.messaging.services(serviceSid)
    .phoneNumbers
    .list({limit: 20});

const getPhoneNumberCountForPlan = async (planId) =>
  (await Plan.findOne({
    where: {
      id: planId
    }
  })).phoneNumberCount;

const removePhoneNumber = (serviceSid, phoneSid, releaseNumber = true) =>
  client.messaging.services(serviceSid)
    .phoneNumbers(phoneSid)
    .remove()
    .then((phoneNumber) => releaseNumber && twilioController.removePhoneNumber(phoneSid));

const removeServicePhoneNumbers = async (serviceSid, mainPhoneSid) => {
  const phoneNumbers = await getMessagingServicePhoneNumbers(serviceSid);
  return Promise.all(phoneNumbers.map((phoneNumber) =>
    mainPhoneSid !== phoneNumber.sid && removePhoneNumber(serviceSid, phoneNumber.sid)
  ));
};

const deleteUserPhoneNumbers = ({ messagingSid, phoneSID }) => {
  if (messagingSid) {
    return removeServicePhoneNumbers(messagingSid, null);
  } else if (phoneSID) {
    return twilioController.removePhoneNumber(phoneSID);
  }
};

export default {
  addPhoneNumbersToService,
  createMessagingService,
  addAccountPhoneNumber,
  getMessagingServicePhoneNumbers,
  fetchMessagingService,
  removePhoneNumber,
  removeServicePhoneNumbers,
  removeService,
  deleteUserPhoneNumbers,
  addPhoneNumber
};
