import * as videoLib from '../lib/video';
import * as middlewareLib from '../utils/middleware';
import * as response from '../lib/response';
import BallotError from '../lib/BallotError';
import * as userLib from '../lib/user';
import { chatCallsEnabled } from '../lib/chat';

export const getToken = middlewareLib.chain(async (event, res) => {
  const {
    queryStringParameters: { identity },
    pathParameters: { accountName },
  } = event;

  const user = await userLib.getByAccountName(accountName);
  if (!user) {
    throw new BallotError({
      message: 'User not found',
      id: 'GET_VIDEO_TOKEN',
      statusCode: 404,
    });
  }

  if (!chatCallsEnabled(user)) {
    throw new BallotError({
      message: 'Chat calls are not enabled',
      id: 'GET_VIDEO_TOKEN',
      statusCode: 403,
    });
  }

  res.send(response.success(videoLib.getToken(identity)));
});
