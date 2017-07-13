import User from '../../models/user';

let updateByKeyValues = (userId, keys, values, successClb, errorClb) => {
  if (!userId || !keys || !keys.length || !values || !values.length
    || keys.length !== values.length) {
    typeof errorClb === 'function' && errorClb('missing parameter');
    return;
  }
  User.findOne({where: {userId}})
    .then(user=> {
      if(!user) {
        typeof errorClb === 'function' && errorClb('user is not found');
      }
      const data = {};
      for (let i = 0; i < keys.length; i++) {
        data[keys[i]] = values[i];
      }
      user.updateAttributes(data).then(() => {
        typeof successClb === 'function' && successClb();
      }).catch((err) => {
        console.log(err);
        typeof errorClb === 'function' && errorClb('user is not updated');
      });

    }).catch(err => {
    typeof errorClb === 'function' && errorClb('user is not found');
  });

};


export default updateByKeyValues;
