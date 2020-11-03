import BallotError from '../../lib/errors/BallotError';
import * as chatLib from '../../lib/chat';
import clients from '../event/clients';

export const createChannel = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName
        }
      },
      body: {
        channelId,
        name,
        description
      }
    } = req;
    if (!channelId || !name) {
      throw new BallotError({
        message: 'missing parameters',
        id: 'CREATE_CHANNEL',
        statusCode: 400
      });
    }
    await chatLib.createChannel({
      channelId,
      channelGroup: accountName
    });
    await chatLib.setChannelMeta({
      name,
      channelId,
      description,
      channelGroup: accountName
    });
    clients.broadcast('/user', accountName, 'chatChannel', {
      action: 'added',
      channelGroup: accountName,
      channelId,
      name,
      description
    });
    res.sendStatus(204);
  } catch (e) {
    next(e);
  }
};

export const removeChannel = async (req, res, next) => {
  try {
    const {
      user: {
        accountName
      },
      params: {
        channelId
      }
    } = req;
    await chatLib.removeChannel({
      channelId,
      channelGroup: accountName
    });
    clients.broadcast('/user', accountName, 'chatChannel', {
      action: 'removed',
      channelGroup: accountName,
      channelId
    });
    res.sendStatus(204);
  } catch (e) {
    next(e);
  }
};

export const resetMessages = async (req, res, next) => {
  try {
    const {
      user: {
        accountName
      },
      body: {
        channels
      }
    } = req;
    await chatLib.resetMessages(JSON.parse(channels));
    clients.broadcast('/user', accountName, 'resetChatMessages', {
      action: 'resetMessages',
      channelGroup: accountName
    });
    res.sendStatus(204);
  } catch (e) {
    next(e);
  }
};
