import userSettings from '../../controllers/user/settings';
import UserSettings from '../../models/user_settings';
import controller from '../../controllers/twilio/messagingService';
import * as userController from '../users/users.controller';
import userLib from '../../lib/users';

export const addPhoneNumbers = async (req, res) => {
  try {
    const { userId, phoneNumberCount } = req.body;
    const { email, phoneNumber, countryCode, messagingSid } = await userLib.getUserTwilioData(userId);
    await controller.addPhoneNumbersToService({ phoneNumber, countryCode, phoneNumberCount, email, serviceSid: messagingSid });
    res.status(200).end();
  } catch (error) {
    res.status(400).json({ error: 'Error while adding phone numbers to messaging service', message: error.message });
  }
};

export const createMessagingServiceWithPhoneNumbers = async (req, res) => {
  try {
    const { userId, phoneNumberCount } = req.body;
    const { email, phoneNumber, countryCode, phoneSID } = await userLib.getUserTwilioData(userId);
    if (!phoneSID) {
      return res.status(400).json({ error: 'Account does not have main phone number' }).end();
    }
    const service = await controller.createMessagingService(email);
    if (!service || !service.sid) {
      return res.status(400).json({ error: 'Error while creating a messaging service' }).end();
    }
    await userSettings.updateMessagingServiceSid(userId, service.sid);
    await controller.addAccountPhoneNumber(service.sid, phoneSID);
    +phoneNumberCount !== 1 && await controller.addPhoneNumbersToService({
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

export const removeMessagingService =  async (req, res) => {
  try {
    const { serviceSid } = req.params;
    const { userId, phoneSID: mainPhoneSid } = await userSettings.getUserSettingByServiceSid(serviceSid);
    if (!serviceSid) return res.status(400).end({ 'error': 'Missing parameter' });
    await controller.removeServicePhoneNumbers(serviceSid, mainPhoneSid);
    await controller.removeService(serviceSid);
    await userSettings.updateMessagingServiceSid(userId, null);
    res.send({});
  } catch (error) {
    res.status(400).json({ error: 'Failed to remove messaging service', message: error.message });
  }
};

export const deletePhoneNumber = async (req, res) => {
  const { serviceSid, phoneSid } = req.params;
  try {
    await controller.removePhoneNumber(serviceSid, phoneSid);
    res.send({}).end();
  } catch (error) {
    res.status(400).json({
      error: 'Failed to remove phone number from messaging service',
      message: error.message
    });
  }
};

export const getMessagingService = async (req, res) => {
  const userId = req.query.userId;
  try {
    const serviceSid = (await UserSettings.findOne({
      where: {
        userId
      }
    })).messagingSid;
    if (!serviceSid) return res.send({});
    const service = await controller.fetchMessagingService(serviceSid);
    const phoneNumbers = await controller.getMessagingServicePhoneNumbers(serviceSid);
    res.send({
      sid: serviceSid,
      friendlyName: service.friendlyName,
      phoneNumbers
    });
  } catch (error) {
    res.status(400).json({ error: 'Failed to get messaging service'});
  }
};
