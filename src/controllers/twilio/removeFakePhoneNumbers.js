import User from '../../models/user';
import UserSettings from '../../models/user_settings';
const { Op } = require("sequelize");

export default (req, res) => {
  console.log('===================');
  User.findAll({where: {phoneNumber: { [Op.ne]: null }}})
    .then(users => {
    console.log(users.length);
    if(users && users.length) {
      let user;
      for (let index in users) {
        user = users[index];
        checkIfPhoneSIDExist(user);
      }
    }
  })

}

function checkIfPhoneSIDExist (user) {
  UserSettings.findOne({where: {userId: user.id, [Op.or]: [{phoneSID: null}, {phoneSID: ''}]}})
    .then(settings => {
      console.log(user.id, settings);
      if(settings) {
        removePhoneNumber(user);
      }
  })
}

function removePhoneNumber (user) {
  console.log('********************', user.phoneNumber);
  User.update({phoneNumber: null}, {where: {userId: user.id}})
    .then(data => {
      console.log('removed phone number for ', user.id);
      console.log('returned data after ', data);
    })
    .catch(err => {
      console.log('error when trying to remove phone number for user ', user.id);
      console.log('error ', err);
    })
}
