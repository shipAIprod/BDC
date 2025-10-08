import * as videoLib from '../../lib/video';
import * as response from '../../lib/response';
import BallotError from '../../lib/BallotError';
import * as userLib from '../../../lib/users';
import { chatCallsEnabled } from '../../../lib/chat';

export const getToken = [
  async (req, res) => {
    const { identity } = req.query;
    const { accountName } = req.params;

    const user = await userLib.getUserByAccountNameAsync(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_VIDEO_TOKEN',
        statusCode: 404,
      });
    }

    if (!chatCallsEnabled(user)) {
      res.send(
        response.failure({
          status: 403,
          message: 'Chat calls are not enabled',
        }),
      );
    }

    res.send(response.success(videoLib.getToken(identity)));
  },
];
