const response = require('../lib/response');
const chatLib = require('../lib/chat');
const axios = require('axios');
const errorHandler = require('../lib/errorHandler');
const { getByAccountName } = require('../lib/user');

const getUserInformationToNotify = async (accountName) => {
  if (!accountName) {
    throw new Error('No accountName provided');
  }

  const userInfo = await getByAccountName(accountName);

  if (!userInfo ||!userInfo.chatNotify || !userInfo.chatNotificationUrl) {
    return null;
  }

  return {
    endpoint: userInfo.chatNotificationUrl,
    metadata: userInfo.chatAuthenticationMetadata
  };
};

const processAuthenticationMetadata = (authenticationMetadata) => {
  if (!authenticationMetadata) {
    return null;
  }

  const { headers, queryParams } = authenticationMetadata;

  return {
    headers,
    queryParams
  };
};

const addQueryParamsToUrl = (url, queryParams) => {
  if (!queryParams) {
    return url;
  }

  const queryParamString = (new URLSearchParams(queryParams)).toString();

  return `${url}?${queryParamString}`;
};

const notifyUsers = async ({
  message,
  users,
  accountName,
  senderUser,
  userInformationToNotify
}) => {
  userInformationToNotify =
    userInformationToNotify && (await getUserInformationToNotify(accountName));
  if (!userInformationToNotify) {
    throw new Error(
      'No endpoint to notify or user does not want to be notified'
    );
  }

  if (
    !users ||
    users.length === 0 ||
    !senderUser ||
    !senderUser.email
  ) {
    throw new Error('Invalid parameters when notifying users');
  }
  const emails = users.reduce((filtered, user) => {
    user.email && filtered.push(user.email);
    return filtered;
  }, []);

  if (emails.length === 0) {
    throw new Error('No users to notify');
  }

  const authenticationMetadata = processAuthenticationMetadata(
    userInformationToNotify.metadata
  );

  const endpointToNotify = authenticationMetadata && addQueryParamsToUrl(
    userInformationToNotify.endpoint,
    authenticationMetadata.queryParams
  );
  const response = await axios.post(
    endpointToNotify,
    {
      msg: message,
      toEmail: emails,
      msgType: 'NEW_MESSAGE',
      dateSent: new Date().toISOString(),
      fromEmail: senderUser.email
    },
    {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...authenticationMetadata.headers && authenticationMetadata.headers
      }
    }
  );

  return response.data;
};

exports.notifyUsersByChatIdWithinChannel = async (event, res) => {
  try {
    const { chatId, channelId } = event.pathParameters;
    const { message, senderId } = JSON.parse(event.body);

    if (!chatId || !channelId || message === undefined || message === null || !senderId) {
      throw new Error('notifyUsersByChatIdWithinChannel - Invalid parameters');
    }

    const userInformationToNotify = await getUserInformationToNotify(chatId);
    if (!userInformationToNotify) {
      return res.json(response.success());
    }

    const senderUser = await chatLib.getOneUser({ userId: senderId, chatId });

    const isDirectChannel = channelId.includes('_');
    const usersToNotify = [];
    if (isDirectChannel) {
      const recipientId = channelId.split('_').find((id) => id !== senderId);

      const recipient = await chatLib.getOneUser({
        userId: recipientId,
        chatId
      });

      usersToNotify.push(recipient);
    } else {
      const channelUsers = ((await chatLib.getAllUsers(chatId))
        .filter((user) => user.userId !== senderId));

      if (channelUsers.length === 0) {
        return res.json(response.success());
      }

      usersToNotify.push(...channelUsers);
    }

    const notificationResponse = await notifyUsers({
      message,
      users: usersToNotify,
      accountName: chatId,
      senderUser,
      userInformationToNotify
    });

    return res.json(response.success());
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure({ status: 400 }));
  }
};
