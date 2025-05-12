const userInfoService = require('../services/userInfo');
const utils = require('./utils');
const uuid = require('uuid');

module.exports.handler = async (event, context) => {
  try {
    const authorizationToken = typeof event.authorizationToken === 'string' ? event.authorizationToken : '';
    if (!authorizationToken) {
      throw new Error('Unauthorized');
    }
    const buffer = new Buffer.from(authorizationToken.replace('Basic ', ''), 'base64');
    const [email, token] = buffer.toString('ascii').split(':');
    const user = await userInfoService.getUserInfoByEmail(email);
    if (user && user.token === token) {
      return utils.buildIAMPolicy(user.userId, 'Allow', event.methodArn, context);
    }
    throw new Error('Unauthorized');
  } catch (e) {
    console.error('Authorize_Customer_Error', e);
    return utils.buildIAMPolicy(uuid.v4(), 'Deny', event.methodArn, context);
  }
};
