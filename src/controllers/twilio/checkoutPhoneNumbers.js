let accountSid = process.env.TWILIO_ACCOUNT_SID;
let authToken = process.env.TWILIO_AUTH_TOKEN;
import twilio from 'twilio';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';


let client = new twilio(accountSid, authToken);

export default (req, res) => {
  res.send({});
  User.findAll({where: {phoneNumber: {$ne: null}}})
    .then(users => {
      let user;
      console.log(users);
      for (let index in users) {
        user = users[index];
        checkPhoneNumbers(user);
      }
    })
}

function checkPhoneNumbers (user) {
  let phoneNumber = user.phoneNumber;
  console.log('phoneNumber -- ', phoneNumber);
  if (phoneNumber) {
    let options = {
      phoneNumber
    };
    client.incomingPhoneNumbers.each(options, function( number) {
      updateUserPhoneSid(number.sid, user.id);
      // console.log(number.sid);
    });
  }
}

function updateUserPhoneSid(phoneSID, userId) {
  UserSettings.update({phoneSID},{where: {userId}})
    .then(data => {
      console.log('user settings updated for user ', userId);
      console.log('returned data  ', data);

    })
    .catch(err => {
      console.log('error when setting phoneSID', err);
    });
}
