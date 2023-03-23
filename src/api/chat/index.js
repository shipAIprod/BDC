import { body as checkBody } from 'express-validator';
import * as chatLib from '../../lib/chat';
import * as planLib from '../../lib/plans';
import * as chatSettingsLib from '../../lib/chatSettings';
import clients from '../event/clients';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import utils from '../../helpers/utils';
import { v4 as uuidv4 } from 'uuid';
const { default: PQueue } = require('p-queue');
import * as Sentry from '@sentry/node';

const userQueue = new PQueue({ 
  concurrency: 5,
  intervalCap: 5,
  interval: 1000
 });
const getAvatarURL = (avatar) => `${process.env.CHAT_S3_URL}${avatar}`;

export const isChatFreeExpired = async (req, res, next) => {
  try {
    const { user: { planId } } = req.data;
    const chatFreeExpiredPlan = await planLib.getChatFreeExpiredPlan();
    if (planId === chatFreeExpiredPlan.id) {
      throw new BallotError({
        id: 'FORBIDDEN',
        message: 'Please upgrade your plan',
        statusCode: 403
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

export const attachGuest = async (req, res, next, userId) => {
  try {
    const {
      data: {
        user: {
          accountName: chatId
        }
      }
    } = req;
    const guest = await chatLib.getUser({ userId, chatId });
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

export const attachChannel = async (req, res, next, channelId) => {
  try {
    const {
      data: {
        user: {
          accountName: channelGroup
        }
      }
    } = req;
    const channel = await chatLib.getChannel({ channelGroup, channelId });
    if (!channel) {
      throw new BallotError({ message: 'channel not found', id: 'CHANNEL_NOT_FOUND', statusCode: 404 });
    }
    req.data = {
      ...req.data,
      channel
    };
    next();
  } catch (e) {
    next(e);
  }
};

export const attachChannelMessages = async (req, res, next) => {
  try {
    const {
      data: {
        channel: {
          id: channelId
        }
      }
    } = req;
    const messages = await chatLib.getChannelMessages(channelId);
    req.data = {
      ...req.data,
      messages
    };
    next();
  } catch (e) {
    next(e);
  }
};

export const attachUsers = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName
        }
      }
    } = req;
    const users = await chatLib.getUsers(accountName);
    req.data = {
      ...req.data,
      users
    };
    next();
  } catch (e) {
    next(e);
  }
};

export const getChannelMessagesDownload = async (req, res, next) => {
  try {
    const {
      data: {
        channel,
        users,
        messages
      }
    } = req;
    const url = await chatLib.createChannelMessagesCsv({ channel, messages, users });
    return res.json({ url });
  } catch (e) {
    next(e);
  }
};

export const createChannel = [
  checkBody('name').isString().not().isEmpty(),
  checkBody('avatarUrl').optional(),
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
          name,
          description,
          avatarUrl
        },
        files
      } = req;
      const channelId = uuidv4();
      let avatar = (files['avatar'] || [{}])[0].key;
      avatar = (avatarUrl) ? avatarUrl : (avatar) ? getAvatarURL(avatar) : undefined;
      const banner = (files['banner'] || [{}])[0].key;

      await chatLib.createChannel({
        channelId,
        channelGroup: accountName
      });
      await chatLib.setChannelMeta({
        name,
        channelId,
        description,
        avatar,
        banner,
        channelGroup: accountName
      });

      const clientData = {
        action: 'added',
        channelGroup: accountName,
        channelId,
        name,
        description
      };
      if (avatar) {
        clientData.avatar = avatar;
      }
      if (banner) {
        clientData.banner = (banner) ? getAvatarURL(banner) : undefined;
      }
      clients.broadcast('/user', accountName, 'chatChannel', clientData);
      res.json({ channelId });
    } catch (e) {
      next(e);
    }
  }
];

export const updateChannel = [
  checkBody('name').isString().not().isEmpty(),
  checkBody('avatarUpdated').optional().isBoolean().toBoolean(),
  checkBody('bannerUpdated').optional().isBoolean().toBoolean(),
  checkBody('avatarUrl').optional(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        data: {
          user: {
            accountName
          },
          channel: {
            custom: {
              avatar: existingAvatar,
              banner: existingBanner
            }
          }
        },
        body: {
          name,
          description,
          avatarUpdated,
          bannerUpdated,
          avatarUrl
        },
        params: {
          channelId
        },
        files
      } = req;

      let avatar = (files['avatar'] || [{}])[0].key;
      avatar = avatarUpdated ? (avatarUrl) ? avatarUrl : avatar ? getAvatarURL(avatar) : undefined : existingAvatar;
      const banner = bannerUpdated ? (files['banner'] || [{}])[0].key : existingBanner;

      await chatLib.setChannelMeta({
        name,
        channelId,
        description,
        avatar,
        banner,
        channelGroup: accountName
      });

      const clientData = {
        action: 'updated',
        channelGroup: accountName,
        channelId,
        name,
        description
      };
      if (avatar) {
        clientData.avatar = avatar;
      }
      if (banner) {
        clientData.banner = (banner) ? getAvatarURL(banner) : undefined;
      }
      clients.broadcast('/user', accountName, 'chatChannel', clientData);
      res.json({ channelId });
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
      }
    } = req;

    const errorResponse = {
      notAllowed: () => {
        throw new BallotError({
          message: 'Not allowed to reset',
          id: 'CHECK_OWNER',
          statusCode: 401
        });
      }
    };

    const channels = req.body.channels
      ? JSON.parse(req.body.channels)
      : (req.params.channelId ? [ req.params.channelId ] : []);
    if (!channels.length) errorResponse.notAllowed();

    const userChannels = await chatLib.listChannels(accountName);
    if (!userChannels.length) errorResponse.notAllowed();

    const channelList = userChannels.map(({ id }) => id);
    req.data.channels = channels;
    for (const channelId of channels) {
      if (channelList.indexOf(channelId) === -1) errorResponse.notAllowed();
      break;
    }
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
      channelGroup: accountName,
      channels
    });
    Sentry.configureScope((scope) => {
      scope.setTag('accountName', accountName);
    });
    Sentry.captureMessage('Chat messages reset');
    res.sendStatus(200);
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
        guest: {
          chatId
        }
      }
    } = req;
    if (accountName !== chatId) {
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

export const removeUser = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName: chatId
        },
        guest: {
          userId
        }
      }
    } = req;
    await chatLib.removeUser({ userId, chatId });
    clients.broadcast('/user', chatId, 'chatUser', {
      action: 'remove',
      accountName: chatId,
      uuid: userId
    });
    res.sendStatus(204);
  } catch (e) {
    next(e);
  }
};

export const removeAllUsers = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName: chatId
        },
        users
      }
    } = req;
    users.forEach(({ userId }) => {
      (async (userId) => {
        userQueue.add(async () => {
          await chatLib.removeUser({ userId, chatId });
          clients.broadcast('/user', chatId, 'chatUser', {
            action: 'remove',
            accountName: chatId,
            uuid: userId
          });
        });    
      })(userId);
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const removeMessage = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName
        }
      },
      params: {
        channelId,
        id: timeToken
      }
    } = req;

    await chatLib.removeMessage({ channelId, timeToken });
    clients.broadcast('/user', accountName, 'resetChatMessages', {
      action: 'removeMessage',
      channelGroup: accountName,
      channelId,
      timeToken
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const createAction = async (req, res, next) => {
  try {
    const {
      params: {
        channelId,
        id: timeToken
      },
      body: {
        type,
        value
      }
    } = req;
    await chatLib.addMessageAction({
      channelId,
      timeToken,
      type,
      value
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const removeAction = async (req, res, next) => {
  try {
    const {
      params: {
        channelId,
        actionId: actionTimeToken,
        id: timeToken,
      }
    } = req;

    await chatLib.removeMessageAction({
      channelId,
      timeToken,
      actionTimeToken
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const isEmailUnique = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName: chatId
        },
        guest
      },
      body: {
        email
      }
    } = req;
    const existingGuest = await chatLib.getUserByEmail({ chatId, email });
    if (existingGuest && existingGuest.userId !== (guest || {}).userId) {
      throw new BallotError({
        message: 'Email already in use',
        id: 'CHAT_EMAIL_UNIQUE',
        statusCode: 409
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

export const isExternalIdUnique = async (req, res, next) => {
  try {
    const {
      data: {
        user: {
          accountName: chatId
        },
        guest
      },
      body: {
        externalId
      }
    } = req;
    if (!externalId) return next();

    const existingGuest = await chatLib.getUserByExternalId({ chatId, externalId });
    if (existingGuest && existingGuest.userId !== (guest || {}).userId) {
      throw new BallotError({
        message: 'External ID in use',
        id: 'CHAT_EXTERNAL_ID_UNIQUE',
        statusCode: 409
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

export const createUser = [
  checkBody('email').isEmail().normalizeEmail(),
  checkBody('name').isString().not().isEmpty().isLength({ min: 2 }),
  checkBody('sponsor').optional().isBoolean().toBoolean(),
  checkBody('avatarUrl').optional(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        data: {
          user: {
            accountName: chatId
          }
        },
        body: {
          email,
          name,
          sponsor,
          avatarUrl,
          externalId = utils.uuidv4()
        },
        file
      } = req;
      let avatar = (file || {}).key;
      avatar = (avatarUrl) ? avatarUrl : (avatar) ? getAvatarURL(avatar) : undefined;
      const userId = utils.uuidv4();
      await chatLib.setUserMeta({
        userId,
        name,
        email,
        externalId,
        avatar,
        chatId,
        sponsor
      });
      res.json({ uuid: userId });
      const clientData = {
        action: 'create',
        accountName: chatId,
        uuid: userId,
        name,
        email,
        externalId,
        sponsor
      };
      if (avatar) {
        clientData.avatar = avatar;
      }
      clients.broadcast('/user', chatId, 'chatUser', clientData);
    } catch (e) {
      next(e);
    }
  }
];

export const updateUser = [
  checkBody('email').isEmail().normalizeEmail(),
  checkBody('name').isString().not().isEmpty().isLength({ min: 2 }),
  checkBody('sponsor').optional().isBoolean().toBoolean(),
  checkBody('avatarUpdated').optional().isBoolean().toBoolean(),
  checkBody('avatarUrl').optional(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        data: {
          user: {
            accountName: chatId
          },
          guest: {
            userId,
            avatar: existingAvatar
          }
        },
        body: {
          email,
          name,
          sponsor,
          externalId = utils.uuidv4(),
          avatarUpdated,
          avatarUrl
        },
        file
      } = req;
      let avatar = (file || {}).key;
      avatar = avatarUpdated ? (avatarUrl) ? avatarUrl : avatar ? getAvatarURL(avatar) : undefined : existingAvatar;
      await chatLib.setUserMeta({
        chatId,
        userId,
        name,
        email,
        externalId,
        avatar,
        sponsor
      });
      res.json({ uuid: userId });
      const clientData = {
        action: 'update',
        accountName: chatId,
        uuid: userId,
        name,
        email,
        externalId,
        sponsor
      };
      if (avatar) {
        clientData.avatar = avatar;
      }
      clients.broadcast('/user', chatId, 'chatUser', clientData);
    } catch (e) {
      next(e);
    }
  }
];

export const updateSettings = [
  async (req, res, next) => {
    try {
      const {
        data: {
          user: {
            accountName
          }
        },
        body: settings
      } = req;

      for (const key in settings) {
        if (chatSettingsLib.DEFAULT_CHAT_SETTINGS[key] === undefined) {
          delete settings[key];
        }
      }

      const newSettings = await chatSettingsLib.updateSettings({ accountName, settings });
      res.sendStatus(200);
      clients.broadcast('/user', accountName, 'chatSettings', {
        action: 'update',
        settings: newSettings
      });
    } catch (e) {
      next(e);
    }
  }
];