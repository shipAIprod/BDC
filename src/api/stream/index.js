import * as streamLib from '../../lib/stream';
import * as streamProviderLib from '../../lib/providers/stream';
import BallotError from '../../lib/errors/BallotError';
import clients from '../event/clients';

export const getAll = (req, res, next) => {
  try {
    const {
      data: {
        user: {
          streams
        }
      }
    } = req;
    res.json(streams.map(({ id, createdAt }) =>
      ({ id, createdAt })
    ));
  } catch (e) {
    next(e);
  }
};

export const attachToRequest = async (req, res, next) => {
  try {
    const {
      params: {
        streamId
      }
    } = req;
    req.data = req.data || {};
    req.data.stream = await streamLib.getStream(streamId);
    if (!req.data.stream) {
      throw new BallotError({
        message: 'Unknown stream',
        id: 'UNKNOWN_STREAM',
        statusCode: 400
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

export const insertPresetTimedMetaData = async (req, res, next) => {
  try {
    const {
      user: {
        accountName
      },
      data: {
        stream: {
          channelArn,
          presetTriggers
        }
      },
      body: {
        pollId
      }
    } = req;
    if (!(presetTriggers || []).length) {
      throw new BallotError({
        message: 'No preset trigger',
        id: 'MISSING_PRESET_TRIGGER',
        statusCode: 400
      });
    }
    const metadata = JSON.parse(presetTriggers[0].metadata);
    metadata.pollId = pollId;
    await streamProviderLib.insertTimedMetaData({
      channelArn,
      metadata: JSON.stringify(metadata)
    });
    // iOS support
    setTimeout(() =>
      clients.broadcast('/user', accountName, 'stream', metadata)
    , 15000);
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};