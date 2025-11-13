import AWS from 'aws-sdk';
import PubNub from 'pubnub';
import BallotError from '../errors/BallotError';
import { Parser } from 'json2csv';
import moment from 'moment';
import ChatGuest from '../../models/chat_guest';
import database from '../database';

const s3 = new AWS.S3({
  region: 'us-east-1',
});
const ADMIN_UUID = 'excitem';
const MESSAGE_HISTORY_COUNT = 100;

const init = (uuid) =>
  new PubNub({
    publishKey: process.env.PUBNUB_PUBLISH_KEY,
    subscribeKey: process.env.PUBNUB_SUBSCRIBE_KEY,
    uuid,
  });

export const createChannel = async ({ channelId, channelGroup }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.channelGroups.addChannels({
      channels: [channelId],
      channelGroup,
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CREATE_CHANNEL',
      statusCode: 400,
    });
  }
};

export const setChannelMeta = async ({
  name,
  avatar,
  banner,
  channelId,
  description,
  channelGroup,
}) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.objects.setChannelMetadata({
      channel: channelId,
      data: {
        name,
        description,
        custom: {
          avatar,
          banner,
          channelGroup,
        },
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_CHANNEL_META',
      statusCode: 400,
    });
  }
};

const removeChannelMetadata = async (channel) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.objects.removeChannelMetadata({
      channel,
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_CHANNEL_METADATA',
      statusCode: 500,
    });
  }
};

const removeChannelFromGroup = async ({ channelId, channelGroup }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.channelGroups.removeChannels({
      channels: [channelId],
      channelGroup,
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_CHANNEL',
      statusCode: 500,
    });
  }
};

export const removeChannel = async ({ channelId, channelGroup }) => {
  await removeChannelMetadata(channelId);
  await removeChannelFromGroup({ channelId, channelGroup });
};

export const listChannels = async (channelGroup) => {
  try {
    const pubnub = init(ADMIN_UUID);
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
      message: e,
      id: 'LIST_CHANNELS',
      statusCode: 400,
    });
  }
};

const resetChannelMessages = async (channel) => {
  try {
    const pubnub = init(ADMIN_UUID);
    return await pubnub.deleteMessages({
      channel,
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'RESET_CHANNEL_MESSAGES',
      statusCode: 500,
    });
  }
};

export const resetMessages = async (channels) =>
  Promise.all(channels.map((channel) => resetChannelMessages(channel)));

export const getUser = async ({ chatId, userId }) => {
  try {
    const data = await ChatGuest.findOne({
      where: {
        userId,
        chatId,
      },
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_USER',
      statusCode: 400,
    });
  }
};

export const getChannel = async ({ channelId }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    const { data } = await pubnub.objects.getChannelMetadata({
      channel: channelId,
      include: {
        customFields: true,
      },
    });
    return data;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_CHANNEL',
      statusCode: 400,
    });
  }
};

export const getUsers = async (chatId) => {
  try {
    const users = await ChatGuest.findAll({
      where: {
        chatId,
      },
    });
    return users.map((user) => user.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_USERS',
      statusCode: 500,
    });
  }
};

const getMessages = async ({ channelId, startTimeToken }) => {
  const pubnub = init(ADMIN_UUID);
  return await pubnub.history({
    channel: channelId,
    includeMeta: true,
    stringifiedTimeToken: true,
    start: startTimeToken,
    count: MESSAGE_HISTORY_COUNT,
  });
};

export const getChannelMessages = async (channelId) => {
  try {
    let messages = [];
    let startTimeToken = 0;
    do {
      const { messages: newMessages, startTimeToken: newStartTimeToken } =
        await getMessages({ channelId, startTimeToken });
      startTimeToken = newStartTimeToken;
      messages = newMessages.concat(messages);
    } while (
      messages.length > 0 &&
      messages.length % MESSAGE_HISTORY_COUNT === 0
    );
    return messages;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_CHANNEL_MESSAGES',
      statusCode: 400,
    });
  }
};

const uploadCsv = ({ key, csv }) =>
  new Promise((y, n) =>
    s3.upload(
      {
        Bucket: process.env.CHAT_S3_BUCKET,
        Body: csv,
        ContentType: 'text/csv',
        Key: key,
      },
      (err, data) => (err ? n(err) : y(data))
    )
  );

const getUnsignedUrl = ({ id }) =>
  `https://${process.env.CHAT_S3_BUCKET}.s3.amazonaws.com/${id}`;


const getSignedUrl = (key) =>
  new Promise((y, n) =>
    s3.getSignedUrl(
      'getObject',
      {
        Bucket: process.env.CHAT_S3_BUCKET,
        Key: key,
        Expires: 60,
      },
      (err, url) => (err ? n(err) : y(url))
    )
);

export const createChannelMessagesCsv = async ({
  channel,
  messages,
  users,
}) => {
  try {
    const pubnub = init(ADMIN_UUID);
    const json2csv = new Parser({
      fields: [
        'date',
        'type',
        'text',
        'attachment',
        'senderId',
        'senderName',
        'senderEmail',
        'senderRole',
        'senderAvatar',
      ],
    });
    const csv = json2csv.parse(
      messages.map(({ timetoken, entry, meta }) => {
        const sender = users.find((user) => user.userId === meta.senderUuid);
        const message = {
          date: moment(timetoken / 10000).format('MM/DD/YYYY h:mm:ss a'),
          senderId: meta.senderUuid,
        };
        if (sender) {
          message.senderName = sender.name;
          message.senderEmail = sender.email || '';
          message.senderRole = sender.sponsor ? 'Sponsor' : 'Guest';
          message.senderAvatar = sender.avatar || '';
          message.senderExternalId = sender.externalId || '';
        }
        if (entry.file) {
          message.type = 'attachment';
          message.text = entry.message.text;
          message.attachment = pubnub.getFileUrl({
            channel: channel.id,
            id: entry.file.id,
            name: entry.file.name,
          });
        } else {
          message.type = 'message';
          message.text = entry.text;
        }
        return message;
      })
    );
    const key = `${channel.name
      .toLowerCase()
      .split(' ')
      .join('-')}-${moment().format('YYYY-MM-DD')}.csv`;
    await uploadCsv({ key, csv });
    return await getUnsignedUrl(key);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_CREATE_CHANNEL_MESSAGES_CSV',
      statusCode: 500,
    });
  }
};

export const getUserByEmail = async ({ chatId, email }) => {
  try {
    const user = await ChatGuest.findOne({
      where: {
        chatId,
        email,
      },
    });
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_USER_BY_EMAIL',
      statusCode: 400,
    });
  }
};

export const getUserByExternalId = async ({ chatId, externalId }) => {
  try {
    const user = await ChatGuest.findOne({
      where: {
        chatId,
        externalId,
      },
    });
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_USER_BY_EXTERNAL_ID',
      statusCode: 400,
    });
  }
};

export const setUserMeta = async ({
  userId,
  name,
  email,
  externalId,
  avatar,
  chatId,
  sponsor,
}) => {
  try {
    // First check if user exists
    const existingUser = await ChatGuest.findOne({
      where: {
        userId,
        chatId,
      },
    });

    let user;
    if (existingUser) {
      // Update existing user
      await ChatGuest.update(
        {
          name,
          email,
          externalId,
          avatar,
          sponsor,
        },
        {
          where: {
            userId,
            chatId,
          },
        }
      );
      // Fetch the updated user
      user = await ChatGuest.findOne({
        where: {
          userId,
          chatId,
        },
      });
    } else {
      // Create new user
      user = await ChatGuest.create({
        userId,
        chatId,
        name,
        email,
        externalId,
        avatar,
        sponsor,
      });
    }

    return user.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_SET_USER_META',
      statusCode: 500,
    });
  }
};

export const removeMessage = async ({ channelId, timeToken }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.deleteMessages({
      channel: channelId,
      start: +timeToken - 1,
      end: timeToken,
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_MESSAGE',
      statusCode: 400,
    });
  }
};

export const removeUser = async ({ userId, chatId }) => {
  try {
    await ChatGuest.destroy({
      where: {
        userId,
        chatId,
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_DELETE_USER',
      statusCode: 500,
    });
  }
};

export const addMessageAction = async ({
  channelId,
  timeToken,
  type,
  value,
}) => {
  try {
    const pubnub = init(ADMIN_UUID);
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
      id: 'CHAT_ADD_MESSAGE_ACTION',
      statusCode: 500,
    });
  }
};

export const removeMessageAction = async ({
  channelId,
  timeToken,
  actionTimeToken,
}) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.removeMessageAction({
      channel: channelId,
      messageTimetoken: timeToken,
      actionTimetoken: actionTimeToken,
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_REMOVE_MESSAGE_ACTION',
      statusCode: 500,
    });
  }
};
