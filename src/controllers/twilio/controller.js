const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const addressSid = process.env.TWILIO_ADDRESS_SID;
import twilio from 'twilio';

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
  if(!supportedCountries[countryCode]) {
    return clb(list);
  }
  const options = {
    smsEnabled: true,
    //voiceEnabled: true, // (optional)
  };
  if (limit) {
    options.limit = limit;
  }
  if(['US', 'CA'].indexOf(countryCode) !== -1) {
    options.areaCode = areaCode;
  } else {
    options.contains = areaCode;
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

const buyPhoneNumber = ({phoneNumber, email, isTest}, clb, errClb) => {
  if(isTest) {
    return clb(null);
  }
  client.incomingPhoneNumbers.create({
    friendlyName: `Ballot - ${email}`,
    smsUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveSMS`,
    voiceUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveCall`,
    phoneNumber,
    addressSid
    // voiceMethod: "GET"
  }, (err, number) => {
    if (err) {
      return errClb(err);
    }
    console.log('Twilio bought phone number ', number.phoneNumber);
    clb(number.sid);
  });
};

const removePhoneNumber = (phoneSid) =>
  client.incomingPhoneNumbers(phoneSid)
  .remove();

export default {
  getPhoneNumbersByAreaCode,
  buyPhoneNumber,
  removePhoneNumber
};
