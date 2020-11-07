import { body as checkBody } from 'express-validator';

import * as chatLib from '../../lib/chat';
import clients from '../event/clients';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';

const getAvatarURL = (avatar) => `${process.env.CHAT_S3_URL}${avatar}`;

export const createChannel = [
  checkBody('name').isString().not().isEmpty(),
  checkBody('channelId').isString().not().isEmpty(),
  handleValidationErrors,
  async (req, res, next) => {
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
        },
        file
      } = req;
      let avatar = (req.file || {}).key;
      if (avatar) {
        avatar = `${process.env.CHAT_S3_URL}${avatar}`;
      }
      await chatLib.createChannel({
        channelId,
        channelGroup: accountName
      });
      await chatLib.setChannelMeta({
        name,
        channelId,
        description,
        avatar,
        channelGroup: accountName
      });
      clients.broadcast('/user', accountName, 'chatChannel', {
        action: 'added',
        channelGroup: accountName,
        channelId,
        name,
        avatar: (avatar) ? getAvatarURL(avatar) : undefined,
        description,
      });
      res.sendStatus(204);
    } catch (e) {
      next(e);
    }
  }
];

export const removeChannel = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName
        }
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

export const checkOwner = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName
        },
      },
      body: {
        channels
      }
    } = req;

    const userChannels = await chatLib.listChannels(accountName);
    if (!userChannels.length) {
      throw new BallotError({
        message: 'Not allowed to reset',
        id: 'CHECK_OWNER',
        statusCode: 401
      });
    }
    const channelList = userChannels.map(({ id }) => id);
    req.data.channels = JSON.parse(channels);
    req.data.channels.map((channelId) => {
      if (channelList.indexOf(channelId) === -1) {
        throw new BallotError({
          message: 'Not allowed to reset',
          id: 'CHECK_OWNER',
          statusCode: 401
        });
      }
    });
    next();
  } catch (e) {
    next(e);
  }
}

export const resetMessages = async (req, res, next) => {
  try {
    const {
      data: {
        channels,
        user: {
          accountName
        }
      }
    } = req;
    await chatLib.resetMessages(channels);
    clients.broadcast('/user', accountName, 'resetChatMessages', {
      action: 'resetMessages',
      channelGroup: accountName
    });
    res.sendStatus(204);
  } catch (e) {
    next(e);
  }
};
