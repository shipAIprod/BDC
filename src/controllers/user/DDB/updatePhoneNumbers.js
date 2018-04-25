import connection from '../../../modules/DDBConnection';
import User from '../../../models/user';
import { getCountryCallingCode } from 'libphonenumber-js';

let submittedJobs = false;
const userUpdates = [];
const processLimit = {
  local: 2,
  staging: 10,
  prod: 30
};
let processerHandle;

function processUpdates() {
  let i = 0;
  while(userUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
    connection.update(userUpdates.pop(), (err, data) => {
      if (err) {
        console.error("Unable to update phoneNumber", err);
      }
    });
  }
  console.log('UpdatePhoneNumbers: Remaining', userUpdates.length);
  if(submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('UpdatePhoneNumbers: Processed user updates');
  }
}

export default (req, res) => {
  User.findAll()
  .then((users) => {
    if(!users) {
      res.status(404).end();
    }
    processerHandle = setInterval(processUpdates, 1000);
    users.forEach((user) => {
      const countryCode = !user.countryCode ? '1' : getCountryCallingCode(user.countryCode);
      const phoneNumber = !user.phoneNumber ? 0 : +`${countryCode}${user.phoneNumber}`;
      const params = {
        TableName: 'user-info',
        Key: {
          userId: +user.id
        },
        UpdateExpression: "set phoneNumber = :phoneNumber",
        ExpressionAttributeValues: {
          ":phoneNumber": phoneNumber
        },
        ReturnValues: "UPDATED_NEW"
      };
      userUpdates.push(params);
    });
    submittedJobs = true;
    res.status(200).end();
  })
  .catch((err) => {
    console.log('UpdatePhoneNumbers: Failed to get users', err);
    res.status(400).end();
  });
};