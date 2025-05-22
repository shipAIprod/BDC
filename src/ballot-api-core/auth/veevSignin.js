const BallotError = require('../lib/BallotError');
const errorHandler = require('../lib/errorHandler');
const response = require('../lib/response');
const cryptoLib = require('../../lib/crypto');
const voterLib = require('../lib/voter');
const createUser = require('./signup').createUser;
const loginAsync = require('./signin').loginAsync;

const loginOrSignUp = async ({ email, group, fullName, accountName }) => {
  try {
    return await loginAsync(email, `${group}${email}${fullName}`);
  } catch (e) {
    const users = await voterLib.checkDuplicateNames(fullName);
    const n = users.length ? ` ${users.length + 1}`  : '';
    const body = JSON.stringify({
        email: email,
        password: `${group}${email}${fullName}`,
        name: `${fullName}${n}`,
        birthday: '1970-01-01',
        accountName
      });
    await createUser({ body });
    return await loginAsync(email, `${group}${email}${fullName}`);
  }
};

module.exports.loginByEncryptedData = async (event, res) => {
  try {
    const {
      query
    } = event.body;
    const {
      accountName,
      group
    } = event.path;
    if (!query) {
      throw new BallotError({
        message: 'Not authorized',
        id: 'LOGIN_BY_ENCRYPTED_DATA_MISSING',
        statusCode: 401
      });
    }
    console.log('cryptoLib.decrypt', cryptoLib.decrypt);
    const {
      Email: email,
      FirstName: firstName,
      LastName: lastName
    } = await cryptoLib.decrypt(query);

    const fullName = `${firstName} ${lastName}`;
    return res.json(response.success(await loginOrSignUp({ email, group, fullName, accountName })));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};
