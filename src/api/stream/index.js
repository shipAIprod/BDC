import * as streamLib from '../../lib/stream';
import * as streamProviderLib from '../../lib/providers/stream';
import BallotError from '../../lib/errors/BallotError';
import clients from '../event/clients';
import * as webPollLib from '../../lib/webPoll';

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

export const attachTriggerToRequest = async (req, res, next) => {
  try {
    const {
      params: {
        triggerType
      },
      data: {
        stream: {
          presetTriggers
        }
      }
    } = req;

    if (!(presetTriggers || []).length) {
      throw new BallotError({
        message: 'No preset trigger',
        id: 'MISSING_PRESET_TRIGGER',
        statusCode: 400
      });
    }

    const presetTrigger = presetTriggers.find(({ type }) =>
      type === triggerType
    );
    if (!presetTrigger) {
      throw new BallotError({
        message: 'Invalid trigger type',
        id: 'INVALID_TRIGGER_TYPE',
        statusCode: 400
      });
    }
    req.data.presetTrigger = presetTrigger;

    next();
  } catch (e) {
    next(e);
  }
};

export const getPresetTimedMetaData = async (req, res, next) => {
  try {
    const {
      data: {
        presetTrigger
      }
    } = req;
    const metadata = JSON.parse(presetTrigger.metadata);
    res.json(metadata);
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
          channelArn
        },
        presetTrigger
      },
      body: {
        pollId
      }
    } = req;

    const metadata = JSON.parse(presetTrigger.metadata);
    metadata.pollId = pollId;
    await streamProviderLib.insertTimedMetaData({
      channelArn,
      metadata: JSON.stringify(metadata)
    });
    // iOS support
    // @todo remove this once both BBL and veev have a new IVS-player version
    setTimeout(() =>
      clients.broadcast('/user', accountName, 'stream', metadata), 15000); // IVS for iOS current doesn't support ultra-low latency mode, hence the 15s, otherwise 3s would be enough
    await webPollLib.setPollStreamStart(pollId);
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};
