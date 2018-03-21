let accountSid = process.env.TWILIO_ACCOUNT_SID;
let authToken = process.env.TWILIO_AUTH_TOKEN;
import twilio from 'twilio';


let client = new twilio(accountSid, authToken);

const getPhoneNumbersByAreaCode = (areaCode, clb) => {
  client.availablePhoneNumbers('US').local.list({
    areaCode: areaCode
  }, function(err, data) {
    let list = [];
    if (data && data.length) {
      for (let i = 0; i < data.length; i++) {
        list.push({
          number: data[i].phoneNumber,
          friendlyName: data[i].friendlyName,
        });
      }
    }

    clb(list);
  });
};

const buyPhoneNumber = (phoneNumber, email, clb, errClb) => {
  client.incomingPhoneNumbers.create({
    friendlyName: "Ballot - " + email,
    smsUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveSMS`,
    voiceUrl: `${process.env.AWS_API_GW_CTRL_API_URL}/api/receiveCall`,
    phoneNumber: phoneNumber,
    // voiceMethod: "GET"
  }, function(err, number) {
    if (err) {
      console.log("error when buying phone number", err);
      return errClb();
    }
    console.log('twilio bought phone number ', number);
    clb(number.sid);
  });
};

export default {
  getPhoneNumbersByAreaCode,
  buyPhoneNumber
};
