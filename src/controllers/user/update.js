import User from '../../models/user';

let updateByKeyValues = (user, keys, values, successClb, errorClb) => {
  if (!user || !keys || !keys.length || !values || !values.length
    || keys.length !== values.length) {
    typeof errorClb === 'function' && errorClb('missing parameter');
    return;
  }

  const data = {};
  for (let i = 0; i < keys.length; i++) {
    data[keys[i]] = values[i];
  }
  User.update(data, { where: { userId: user.id }}).then(() => {
    typeof successClb === 'function' && successClb();
  }).catch((err) => {
    console.log(err);
    typeof errorClb === 'function' && errorClb('user is not updated');
  });
};


export default updateByKeyValues;
