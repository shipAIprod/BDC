import twilio from 'twilio';
import * as Sentry from '@sentry/node';

import BallotError from '../../lib/errors/BallotError';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const addressSid = process.env.TWILIO_ADDRESS_SID;

const client = new twilio(accountSid, authToken);
const supportedCountries = {
  'US': {
    type: 'local'
  },
  'CA': {
    type: 'local'
  },
  'GB': {
    type: 'local'
  }
};

const getPhoneNumbersByAreaCode = (areaCode, countryCode, limit, clb) => {
  const list = [];
  countryCode = countryCode.toUpperCase();
  if (!supportedCountries[countryCode]) {
    return clb(list);
  }
  const options = {
    smsEnabled: true,
    //voiceEnabled: true, // (optional)
  };
  if (limit) {
    options.limit = limit;
  }
  if (areaCode) {
    if (['US', 'CA'].includes(countryCode)) {
      options.areaCode = areaCode;
    } else {
      options.contains = areaCode;
    }
  }
  client.availablePhoneNumbers(countryCode)[supportedCountries[countryCode].type].list(options, (err, data) => {
    if (!data || !data.length) return clb(list);
    for (let i = 0; i < data.length; i++) {
      list.push({
        number: data[i].phoneNumber,
        friendlyName: data[i].friendlyName,
      });
    }

    clb(list);
  });
};

const buyPhoneNumber = async ({ phoneNumber, email, isTest }) =>
  new Promise((y, n) => {
    if (isTest) {
      return y(null);
    }

    client.incomingPhoneNumbers.create({
      friendlyName: `Ballot - ${email}`,
      smsUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveSMS`,
      voiceUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveCall`,
      phoneNumber,
      addressSid
    }, (e, number) => {
      if (e) {
        return n(new BallotError({
          message: e,
          id: 'TWILIO BUY PHONE NUMBER',
          statusCode: 410
        }));
      }

      Sentry.configureScope((scope) => {
        scope.setTag('sid', number.sid);
        scope.setTag('phoneNumber', number.phoneNumber);
        scope.setTag('email', email);
      });
      Sentry.captureMessage('Twilio phone number purchased');

      y(number.sid);
    });
  });

const removePhoneNumber = (phoneSid) =>
  client.incomingPhoneNumbers(phoneSid)
    .remove()
    .catch((err) => {
      // 20404 = Twilio "resource not found" (number already released or deleted)
      if (err.code === 20404 || err.status === 404) {
        return;
      }
      throw err;
    });

export default {
  getPhoneNumbersByAreaCode,
  buyPhoneNumber,
  removePhoneNumber
};
