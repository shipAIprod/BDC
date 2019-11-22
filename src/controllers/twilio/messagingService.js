import twilioController from "./controller";
import twilio from 'twilio';
import userSettings from '../user/settings';
import Plan from "../../models/plan";
import UserSettings from "../../models/user_settings";
import request from 'request-promise-native';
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
  const user = await User.findOne({
    where: {
      userId
    },
    include: [ UserSettings ]
  });
  const { email, phoneNumber, countryCode } = user;
  const { phoneSID, messagingSid } = user.user_setting;
  return { email, phoneNumber, countryCode, phoneSID, messagingSid };
};

export const addPhoneNumbers = async (req, res) => {
  try {
    const { userId, phoneNumberCount } = req.body;
    const { email, phoneNumber, countryCode, messagingSid } = await getUserData(userId);
    await addPhoneNumbersToService({ phoneNumber, countryCode, phoneNumberCount, email, serviceSid: messagingSid });
    res.status(200).end();
  } catch (error) {
    res.status(400).json({ error: 'Error while adding phone numbers to messaging service', message: error.message });
  }
};

export const createMessagingServiceWithPhoneNumbers = async (req, res) => {
  const { userId, phoneNumberCount } = req.body;
  try {
    const { email, phoneNumber, countryCode, phoneSID } = await getUserData(userId);
    if (!phoneSID) {
      res.status(400).json({ error: 'Account does not have main phone number' }).end();
    }
    const service = await createMessagingService(email);
    if (!service || !service.sid) {
      res.status(400).json({ error: 'Error while creating a messaging service' }).end();
    }

    await userSettings.updateMessagingServiceSid(userId, service.sid);
    await addAccountPhoneNumber(service.sid, phoneSID);
    +phoneNumberCount !== 1 && await addPhoneNumbersToService({
      phoneNumber,
      countryCode,
      phoneNumberCount: +phoneNumberCount - 1,
      email,
      serviceSid: service.sid
    });
    res.status(200).end();
  } catch (error) {
    res.status(400).json({ error: 'Error while creating a messaging service', message: error.message });
  }
};

const fetchMessagingService = async (serviceSid) =>
  await client.messaging.services(serviceSid)
    .fetch();

export const removeServicePhoneNumbers = async (serviceSid, mainPhoneSid) => {
  const phoneNumbers = await getMessagingServicePhoneNumbers(serviceSid);
  return Promise.all(phoneNumbers.map(async (phoneNumber) => {
    mainPhoneSid !== phoneNumber.sid && await removePhoneNumber(serviceSid, phoneNumber.sid);
  }));
};

const removeService = (serviceSid) =>
  client.messaging.services(serviceSid)
  .remove();

export const removeMessagingService =  async (req, res) => {
  const { userId, serviceSid, mainPhoneSid } = req.body;
  if (!serviceSid) res.send({}).end();
  try {
    await removeServicePhoneNumbers(serviceSid, mainPhoneSid);
    await removeService(serviceSid);
    await userSettings.updateMessagingServiceSid(userId, null);
    res.send({ serviceSid });
  } catch (error) {
    res.status(400).json({ error: 'Failed to remove messaging service', message: error.message });
  }
};

export const removePhoneNumber = (serviceSid, phoneSid) =>
  client.messaging.services(serviceSid)
  .phoneNumbers(phoneSid)
  .remove()
  .then(async (phoneNumber) => {
    await twilioController.removePhoneNumber(phoneSid);
  });

export const deletePhoneNumber = async (req, res) => {
  const { serviceSid, phoneSid } = req.body;
  try {
    const phoneNumber = await removePhoneNumber(serviceSid, phoneSid);
    res.send(phoneNumber).end();
  } catch (error) {
    res.status(400).json({
      error: 'Failed to remove phone number from messaging service',
      message: error.message
    });
  }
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

export const getMessagingService = async (req, res, next) => {
  const userId = req.query.userId;
  try {
    const serviceSid = (await UserSettings.findOne({
      where: {
        userId
      }
    })).messagingSid;
    if (!serviceSid) return res.send({});
    const service = await fetchMessagingService(serviceSid);
    const phoneNumbers = await getMessagingServicePhoneNumbers(serviceSid);
    res.send({
      sid: serviceSid,
      friendlyName: service.friendlyName,
      phoneNumbers
    });
  } catch (error) {
    res.status(400).json({ error: 'Failed to get messaging service'});
  }
};
