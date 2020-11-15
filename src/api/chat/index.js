import { body as checkBody } from 'express-validator';

import * as chatLib from '../../lib/chat';
import clients from '../event/clients';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';

const getAvatarURL = (avatar) => `${process.env.CHAT_S3_URL}${avatar}`;

export const attachGuest = async (req, res, next, guestId) => {
  try {
    const guest = await chatLib.getUser(guestId);
    if (!guest) {
      throw new BallotError({ message: 'guest not found', id: 'GUEST_NOT_FOUND', statusCode: 404 });
    }
    req.data = {
      ...req.data,
      guest
    };
    next();
  } catch (e) {
    next(e);
  }
};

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
};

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

export const checkGuestOwner = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName
        },
        guest
      }
    } = req;
    if (accountName !== (guest.custom || {}).channelGroup) {
      throw new BallotError({
        message: 'You cannot modify this guest',
        id: 'CHAT_IS_GUEST_OWNER',
        statusCode: 401
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

export const removeGuest = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName
        },
        guest: {
          id: guestId
        }
      }
    } = req;
    await chatLib.setUserMeta({ uuid: guestId });
    clients.broadcast('/user', accountName, 'chatGuest', {
      action: 'remove',
      channelGroup: accountName,
      guestId
    });
    res.sendStatus(204);
  } catch (e) {
    next(e);
  }
};
