import AuthenticationUser from '../../models/authentication_user';

async function findUserByEmail(email) {
  const data = await AuthenticationUser.findOne({
    where: { email },
  });
  if (!data) {
    console.log('Unknown user', data);
    return null;
  }
  return data.get({ plain: true });
}

async function findUserByEmailAndAccount(email, accountName) {
const data = await AuthenticationUser.findOne({
    where: {
    email,
    accountName,
    },
});
if (!data) {
    console.log('Unknown user', data);
    return null;
}
return data.get({ plain: true });
}

export { findUserByEmail, findUserByEmailAndAccount };
