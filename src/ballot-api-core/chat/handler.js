const uuid = require('uuid');
const { sha256 } = require('../utils/hash');
const chatLib = require('../lib/chat');
const chatSettingsLib = require('../lib/chatSettings');
const client = require('../lib/client');
const BallotError = require('../lib/BallotError');
const middlewareLib = require('../utils/middleware');
const LambdaCache = require('../lib/LambdaCache');
const Cache = new LambdaCache();
const response = require('../lib/response');
const userLib = require('../lib/user');

const broadcastUserUpdate = async ({ action, name, email, avatar, bio, phone, facebookUrl, title, chatId, userId, externalId, sponsor = false }) => {
  await client.broadcast({
    resource: 'user',
    instance: chatId,
    event: 'chatUser',
    data: {
      action,
      uuid: userId,
      name,
      email,
      avatar,
      bio,
      phone,
      facebookUrl,
      title,
      externalId,
      accountName: chatId,
      sponsor
    }
  });
};

const attachChatUser = async (event) => {
  const {
    pathParameters: {
      accountName: chatId,
      guestId: userId
    }
  } = event;
  const user = await chatLib.getOneUser({ userId, chatId });

  if (!user) {
    throw new BallotError({
      id: 'ATTACH_CHAT_USER',
      message: 'User not found by ID for channel group',
      statusCode: 404
    });
  }

  event.data = {
    ...event.data,
    user
  };
};

const validatePlan = async (event) => {
  const { pathParameters: { accountName } } = event;
  const user = await userLib.getByAccountName(accountName);
  if (user && user.isChatExpired) {
    throw new BallotError({
      id: 'FORBIDDEN',
      message: 'Please upgrade your plan',
      statusCode: 403
    });
  }
};

const attachChatUserByEmail = async (event) => {
  const {
    pathParameters: {
      accountName: chatId
    }
  } = event;
  const {
    email
  } = JSON.parse(event.body);

  const user = email && await chatLib.getUserByEmail({ chatId, email }) || null;
  event.data = {
    ...event.data,
    user
  };
};

const checkCode = async (event) => {
  const {
    pathParameters: {
      accountName: chatId
    },
    data: {
      user
    }
  } = event;
  const {
    code
  } = JSON.parse(event.body);

  if (!(user || {}).sponsor) {
    return;
  }

  const { userId, email, codeHash } = user;

  if (!code) {
    const newCode = await chatLib.setCode({ userId, chatId });
    await chatLib.sendCode({ email, code: newCode });
    throw new BallotError({
      id: 'CODE_REQUIRED',
      message: 'code is required',
      statusCode: 400
    });
  }

  if (!codeHash || codeHash !== sha256(`${code}`)) {
    throw new BallotError({
      id: 'CODE_INCORRECT',
      message: 'incorrect code',
      statusCode: 401
    });
  }

  return { uuid: userId };
};

const validateSchema = (event) => {
  const {
    email
  } = JSON.parse(event.body);

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  if (email && !emailRegex.test(email)) {
    throw new BallotError({
      id: 'INVALID_EMAIL_FORMAT',
      message: `the format of the email \'${email}\' is invalid`,
      statusCode: 400
    });
  }
};

const updateChatUser = async (event, res) => {
  const {
    data: {
      user
    }
  } = event;

  if (!user) {
    return res.json(response.failure());
  }

  const {
    name,
    email,
    externalId,
    avatar,
    bio,
    phone,
    facebookUrl,
    title
  } = JSON.parse(event.body);

  if (name) {
    user.name = name;
  }
  if (!externalId) {
    user.externalId = uuid.v4();
  }
  if (email) {
    user.email = email;
  }
  if (avatar) {
    user.avatar = avatar;
  }
  if (bio) {
    user.bio = bio;
  }
  if (phone) {
    user.phone = phone;
  }
  if (facebookUrl) {
    user.facebookUrl = facebookUrl;
  }
  if (title) {
    user.title = title;
  }

  await chatLib.setMetaData(user);
  await broadcastUserUpdate({ ...user, action: 'update' });
  return res.json(response.success({ uuid: user.userId }));
};

const createChatUser = async (event, res) => {
  const {
    pathParameters: {
      accountName: chatId
    }
  } = event;
  const {
    name,
    email,
    externalId: _externalId,
    avatar,
    bio,
    phone,
    facebookUrl,
    title
  } = JSON.parse(event.body);
  const userId = uuid.v4();
  const externalId = _externalId ? _externalId : uuid.v4();
  await chatLib.setMetaData({
    userId,
    name,
    email,
    externalId,
    avatar,
    bio,
    phone,
    facebookUrl,
    title,
    chatId
  });
  chatId && await broadcastUserUpdate({ action: 'create', chatId, name, email, avatar, bio, phone, facebookUrl, title, externalId, userId });
  return res.json(response.success({ uuid: userId }));
};

const createChatReaction = async (event, res) => {
  const {
    pathParameters: {
      channelId,
      messageId: timeToken
    }
  } = event;
  const {
    userUuid,
    type,
    value
  } = JSON.parse(event.body);

  await chatLib.addMessageAction({
    userUuid,
    channelId,
    timeToken,
    type,
    value
  });

  return res.json(response.success({}));
};

const removeChatReaction = async (event, res) => {
  const {
    pathParameters: {
      channelId,
      messageId: timeToken,
      actionId: actionTimeToken
    }
  } = event;

  await chatLib.removeMessageAction({
    channelId,
    timeToken,
    actionTimeToken
  });

  return res.json(response.success({}));
};

const validateProtectedDomain = async (event) => {
  const { pathParameters: { accountName } } = event;
  const user = await userLib.getByAccountName(accountName);

  if (!user) {
    throw new BallotError({
      id: 'USER_NOT_FOUND',
      message: `user with account name ${accountName} not found`,
      statusCode: 404
    });
  }

  const chatSettings = await chatSettingsLib.getAll(accountName);
  const { enableProtectedDomains } = chatSettings;

  if (enableProtectedDomains) {
    const domain = (event.headers.Origin || event.headers.origin).split('://')[1];
    const { protectedDomains } = chatSettings;
    const isDomainProtected = protectedDomains.find((protectedDomain) => protectedDomain === domain);

    if (!isDomainProtected) {
      throw new BallotError({
        id: 'DOMAIN_NOT_PROTECTED',
        message: `domain ${domain} is not protected`,
        statusCode: 403
      });
    }
  }
};


exports.listChannels = middlewareLib.chain(
  validatePlan,
  async (event, res) => {
    const {
      pathParameters: {
        accountName
      }
    } = event;
    const cacheKey = `listChannels-${accountName}`;
    if (!Cache.get(cacheKey)) {
      const channels = await chatLib.listChannels(accountName);
      Cache.set({
        key: cacheKey,
        value: channels.map((channel) => {
          if (channel.custom.avatar) {
            channel.avatar = channel.custom.avatar.includes('/static') || channel.custom.avatar.includes(process.env.CHAT_S3_URL)
              ? channel.custom.avatar
              : `${process.env.CHAT_S3_URL}${channel.custom.avatar}`;
          }
          if (channel.custom.banner) {
            channel.banner = `${process.env.CHAT_S3_URL}${channel.custom.banner}`;
          }
          return channel;
        })
      });
    }
    return res.json(response.success(Cache.get(cacheKey)));
  }
);

exports.getAllUsers = middlewareLib.chain(
  validatePlan,
  async (event, res) => {
    const {
      pathParameters: {
        accountName: chatId
      }
    } = event;
    return res.json(response.success(await chatLib.getAllUsers(chatId)));
  }
);

exports.loginGuest = middlewareLib.chain(
  // validateProtectedDomain,
  validatePlan,
  attachChatUserByEmail,
  checkCode,
  validateSchema,
  updateChatUser,
  createChatUser
);

exports.updateChatUser = middlewareLib.chain(
  validatePlan,
  attachChatUser,
  validateSchema,
  updateChatUser
);

exports.createChatReaction = middlewareLib.chain(
  validatePlan,
  createChatReaction
);

exports.removeChatReaction = middlewareLib.chain(
  validatePlan,
  removeChatReaction
);

exports.getChatSettings = middlewareLib.chain(
  validatePlan,
  async (event, res) => {
    const {
      pathParameters: {
        accountName
      }
    } = event;
    const cacheKey = `getChatSettings-${accountName}`;
    if (!Cache.get(cacheKey)) {
      Cache.set({
        key: cacheKey,
        value: await chatSettingsLib.getAll(accountName)
      });
    }
    return res.json(response.success(Cache.get(cacheKey)));
  }
);
