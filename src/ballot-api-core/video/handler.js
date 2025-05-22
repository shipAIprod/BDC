const videoLib = require('../lib/video');
const middlewareLib = require('../utils/middleware');
const response = require('../lib/response');
const BallotError = require('../lib/BallotError');
const userLib = require('../lib/user');
const { chatCallsEnabled } = require('../lib/chat');

exports.getToken = middlewareLib.chain(
  async (event, res) => {
    const {
      queryStringParameters: {
        identity
      },
      pathParameters: { accountName }
    } = event;

    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_VIDEO_TOKEN',
        statusCode: 404
      });
    }

    if (!chatCallsEnabled(user)) {
      throw new BallotError({
        message: 'Chat calls are not enabled',
        id: 'GET_VIDEO_TOKEN',
        statusCode: 403
      });
    }

    return res.json(response.success(videoLib.getToken(identity)));
  }
);