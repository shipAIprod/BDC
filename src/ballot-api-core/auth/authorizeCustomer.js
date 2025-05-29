const userInfoService = require('../services/userInfo');

module.exports.handler = async (req, res, next) => {
  try {
    const authorizationToken =
      typeof req.authorizationToken === 'string' ? req.authorizationToken : '';
    if (!authorizationToken) {
      throw new Error('Unauthorized');
    }
    const buffer = new Buffer.from(authorizationToken.replace('Basic ', ''), 'base64');
    const [email, token] = buffer.toString('ascii').split(':');
    const user = await userInfoService.getUserInfoByEmail(email);
    if (user && user.token === token) {
      req.user = { id: user.userId };
      next();
    }
    throw new Error('Unauthorized');
  } catch (e) {
    console.error('Authorize_Customer_Error', e);
    res.status(401).json({ error: 'Unauthorized' });
  }
};
