const { sha256 } = require('../utils/hash');
const Pubnub = require('./pubnub');
const BallotError = require('./BallotError');
const emailLib = require('./providers/email');
const ddb = require('./ddb');

const MESSAGE_HISTORY_COUNT = 100;

const getPubnubError = (e) => {
  const error = ((e.status || {}).errorData || {}).error;
  if(!error) {
    return '';
  }

  let message = error.message;
  (error.details || []).forEach((detail) => {
    message += ` ${detail.message}`;
  });
  return message;
}

const listChannels = async (channelGroup) => {
  try {
    const pubnub = Pubnub();
    const response = await pubnub.objects.getAllChannelMetadata({
      include: {
        totalCount: true,
        customFields: true
      },
      filter: `custom.channelGroup == '${channelGroup}'`
    });
    return response.data;
  } catch (e) {
    throw new BallotError({
      message: getPubnubError(e) || 'Failed to get channel list',
      id: 'LIST_CHANNELS',
      statusCode: 400
    });
  }
};

const getAllUsers = async (chatId) => {
  try {
    const result = [];
    const params = {
      TableName: 'chat-guests',
      FilterExpression: 'chatId = :chatId',
      ExpressionAttributeValues: {
        ':chatId': chatId
      },
    };

    do {
      const { Items, LastEvaluatedKey } = await ddb.scan(params).promise();
      result.push(...(Items || []));
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey)
    
    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_META_DATA',
      statusCode: 400
    });
  }
};

const getOneUser = async ({ userId, chatId }) => {
  try {
    const { Item: data } = await ddb.get({
      TableName: 'chat-guests',
      Key: {
        userId,
        chatId
      }
    }).promise();
    return data;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ONE_USER',
      statusCode: 500
    });
  }
};

const setMetaData = async ({ userId, name, email = null, externalId = null, avatar = null, bio = null, phone = null, facebookUrl = null, title = null, chatId, sponsor = false }) => {
  try {
    await ddb.put({
      TableName: 'chat-guests',
      Item: {
        userId,
        chatId,
        name,
        email,
        externalId,
        avatar,
        bio,
        phone,
        facebookUrl,
        title,
        sponsor
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_META_DATA',
      statusCode: 500
    });
  }
};

const getUserByEmail = async ({ chatId, email }) => {
  try {
    const { Items: data } = await ddb.scan({
      TableName: 'chat-guests',
      FilterExpression: `chatId = :chatId and email = :email`,
      ExpressionAttributeValues: {
        ':chatId': chatId,
        ':email': email
      }
    }).promise();
    return (data || [null])[0];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_SPONSOR',
      statusCode: 500
    });
  }
};

const setCode = async ({ userId, chatId }) => {
  try {
    const code = Math.floor(100000 + Math.random() * 900000);
    const hash = sha256(`${code}`);
    const user = await getOneUser({ userId, chatId });
    if (!user) return;
    await ddb.update({
      TableName: 'chat-guests',
      Key: {
        userId,
        chatId
      },
      UpdateExpression: 'set codeHash = :hash',
      ExpressionAttributeValues: {
        ':hash': hash
      },
      ReturnValues: 'UPDATED_NEW'
    }).promise();
    return code;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_CODE',
      statusCode: 500
    });
  }
};

const addMessageAction = async ({ userUuid, channelId, timeToken, type, value }) => {
  try {
    const pubnub = Pubnub(userUuid);
    await pubnub.addMessageAction({
      channel: channelId,
      messageTimetoken: timeToken,
      action: {
        type,
        value
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_ADD_MESSAGE_ACTION',
      statusCode: 500
    });
  }
};

const removeMessageAction = async ({ channelId, timeToken, actionTimeToken }) => {
  try {
    const pubnub = Pubnub();
    await pubnub.removeMessageAction({
      channel: channelId,
      messageTimetoken: timeToken,
      actionTimetoken: actionTimeToken
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_REMOVE_MESSAGE_ACTION',
      statusCode: 500
    });
  }
};

const sendCode = async ({ email, code }) => {
  const message = `Hello!<br />
    <br />
    Here is your chat verification code:<br />
    <strong>${code}</strong><br />
    <br />
    Thanks,<br />
    Digital Joy Support`;
  await emailLib.send({
    to: email,
    subject: 'Your Chat Verification Code',
    message
  });
};

const chatCallsEnabled = (user) => {
  return user.chatVideoEnabled && user.chatAudioEnabled;
};

const getMessages = async ({ channel, startTimeToken }) => {
  const pubnub = Pubnub();
  return await pubnub.history({
    channel,
    includeMeta: true,
    stringifiedTimeToken: true,
    start: startTimeToken,
    count: MESSAGE_HISTORY_COUNT
  });
};

const getChannelMessages = async (channel) => {
  try {
    const messages = [];
    let startTimeToken = 0;
    do {
      const {
        messages: newMessages,
        startTimeToken: newStartTimeToken
      } = await getMessages({ channel, startTimeToken });
      startTimeToken = newStartTimeToken;
      messages.push(...newMessages);
    } while (messages.length > 0 && messages.length % MESSAGE_HISTORY_COUNT === 0);
    return messages;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_CHANNEL_MESSAGES',
      statusCode: 400
    });
  }
};

module.exports = {
  listChannels,
  getAllUsers,
  getOneUser,
  setMetaData,
  getUserByEmail,
  setCode,
  addMessageAction,
  removeMessageAction,
  sendCode,
  chatCallsEnabled,
  getChannelMessages
};