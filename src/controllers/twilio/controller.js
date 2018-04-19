const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
import twilio from 'twilio';

const client = new twilio(accountSid, authToken);
const supportedCountries = {
  'US': {
    type: 'local'
  },
  'CA': {
    type: 'local'
  },
  'UK': {
    type: 'mobile'
  }
};

const getPhoneNumbersByAreaCode = (areaCode, countryCode, clb) => {
  const list = [];
  countryCode = countryCode.toUpperCase();
  if(!supportedCountries[countryCode]) {
    return clb(list);
  }
  client.availablePhoneNumbers(countryCode)[supportedCountries[countryCode].type].list({
    areaCode,
    SmsEnabled: true,
    //VoiceEnabled: true, // (optional)
  }, (err, data) => {
    if (!data || !data.length) return;
    for (let i = 0; i < data.length; i++) {
      list.push({
        number: data[i].phoneNumber,
        friendlyName: data[i].friendlyName,
      });
    }

    clb(list);
  });
};

const buyPhoneNumber = (phoneNumber, email, clb, errClb) => {
  client.incomingPhoneNumbers.create({
    friendlyName: `Ballot - ${email}`,
    smsUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveSMS`,
    voiceUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveCall`,
    phoneNumber,
    // voiceMethod: "GET"
  }, (err, number) => {
    if (err) {
      console.log('error when buying phone number', err);
      return errClb();
    }
    console.log('twilio bought phone number ', number);
    clb(number.sid);
  });
};

export default {
  getPhoneNumbersByAreaCode,
  buyPhoneNumber,
};
