const { sha256 } = require("../utils/hash");
const Pubnub = require("./pubnub");
const BallotError = require("./BallotError");
const emailLib = require("./providers/email");
const ChatGuest = require("../../models/chat_guest");

const MESSAGE_HISTORY_COUNT = 100;

const getPubnubError = (e) => {
  const error = ((e.status || {}).errorData || {}).error;
  if (!error) {
    return "";
  }

  let message = error.message;
  (error.details || []).forEach((detail) => {
    message += ` ${detail.message}`;
  });
  return message;
};

const listChannels = async (channelGroup) => {
  try {
    const pubnub = Pubnub();
    const response = await pubnub.objects.getAllChannelMetadata({
      include: {
        totalCount: true,
        customFields: true,
      },
      filter: `custom.channelGroup == '${channelGroup}'`,
    });
    return response.data;
  } catch (e) {
    throw new BallotError({
      message: getPubnubError(e) || "Failed to get channel list",
      id: "LIST_CHANNELS",
      statusCode: 400,
    });
  }
};

const getAllUsers = async (chatId) => {
  try {
    const users = await ChatGuest.findAll({
      where: { chatId },
      raw: true,
    });
    return users;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "GET_USER_META_DATA",
      statusCode: 400,
    });
  }
};

const getOneUser = async ({ userId, chatId }) => {
  try {
    const user = await ChatGuest.findOne({
      where: { userId, chatId },
      raw: true,
    });
    return user;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "GET_ONE_USER",
      statusCode: 500,
    });
  }
};

const setMetaData = async ({
  userId,
  name,
  email = null,
  externalId = null,
  avatar = null,
  bio = null,
  phone = null,
  facebookUrl = null,
  title = null,
  chatId,
  sponsor = false,
}) => {
  try {
    const existingUser = await ChatGuest.findOne({
      where: { userId, chatId },
    });

    if (existingUser) {
      await existingUser.update({
        name,
        email,
        externalId,
        avatar,
        bio,
        phone,
        facebookUrl,
        title,
        sponsor,
      });
    } else {
      await ChatGuest.create({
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
        sponsor,
      });
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "SET_META_DATA",
      statusCode: 500,
    });
  }
};

const getUserByEmail = async ({ chatId, email }) => {
  try {
    const user = await ChatGuest.findOne({
      where: { chatId, email },
      raw: true,
    });
    return user;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "GET_SPONSOR",
      statusCode: 500,
    });
  }
};

const setCode = async ({ userId, chatId }) => {
  try {
    const code = Math.floor(100000 + Math.random() * 900000);
    const hash = sha256(`${code}`);
    const user = await getOneUser({ userId, chatId });
    if (!user) return;

    await ChatGuest.update({ codeHash: hash }, { where: { userId, chatId } });
    return code;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "SET_CODE",
      statusCode: 500,
    });
  }
};

const addMessageAction = async ({
  userUuid,
  channelId,
  timeToken,
  type,
  value,
}) => {
  try {
    const pubnub = Pubnub(userUuid);
    await pubnub.addMessageAction({
      channel: channelId,
      messageTimetoken: timeToken,
      action: {
        type,
        value,
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "CHAT_ADD_MESSAGE_ACTION",
      statusCode: 500,
    });
  }
};

const removeMessageAction = async ({
  channelId,
  timeToken,
  actionTimeToken,
}) => {
  try {
    const pubnub = Pubnub();
    await pubnub.removeMessageAction({
      channel: channelId,
      messageTimetoken: timeToken,
      actionTimetoken: actionTimeToken,
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "CHAT_REMOVE_MESSAGE_ACTION",
      statusCode: 500,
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
    subject: "Your Chat Verification Code",
    message,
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
    count: MESSAGE_HISTORY_COUNT,
  });
};

const getChannelMessages = async (channel) => {
  try {
    const messages = [];
    let startTimeToken = 0;
    do {
      const { messages: newMessages, startTimeToken: newStartTimeToken } =
        await getMessages({ channel, startTimeToken });
      startTimeToken = newStartTimeToken;
      messages.push(...newMessages);
    } while (
      messages.length > 0 &&
      messages.length % MESSAGE_HISTORY_COUNT === 0
    );
    return messages;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "CHAT_GET_CHANNEL_MESSAGES",
      statusCode: 400,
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
  getChannelMessages,
};
