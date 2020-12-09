import AWS from 'aws-sdk';
import PubNub from 'pubnub';
import BallotError from '../errors/BallotError';
import { Parser } from 'json2csv';
import moment from 'moment';

const s3 = new AWS.S3();
const ADMIN_UUID = 'excitem';
const MESSAGE_HISTORY_COUNT = 100;
const USER_COUNT = 100;

const init = (uuid) => new PubNub({
  publishKey: process.env.PUBNUB_PUBLISH_KEY,
  subscribeKey: process.env.PUBNUB_SUBSCRIBE_KEY,
  uuid
});

export const createChannel = async ({ channelId, channelGroup }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.channelGroups.addChannels({
      channels: [ channelId ],
      channelGroup
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CREATE_CHANNEL',
      statusCode: 400
    });
  }
};

export const setChannelMeta = async ({ name, avatar, channelId, description, channelGroup }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.objects.setChannelMetadata({
      channel: channelId,
      data: {
        name,
        description,
        custom: {
          avatar,
          channelGroup
        }
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_CHANNEL_META',
      statusCode: 400
    });
  }
};

const removeChannelMetadata = async (channel) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.objects.removeChannelMetadata({
      channel
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_CHANNEL_METADATA',
      statusCode: 500
    });
  }
};

const removeChannelFromGroup = async ({ channelId, channelGroup }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.channelGroups.removeChannels({
      channels: [channelId],
      channelGroup
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_CHANNEL',
      statusCode: 500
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
        customFields: true
      },
      filter: `custom.channelGroup == '${channelGroup}'`
    });
    return response.data;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'LIST_CHANNELS',
      statusCode: 400
    });
  }
};

const resetChannelMessages = async (channel) => {
  try {
    const pubnub = init(ADMIN_UUID);
    return await pubnub.deleteMessages({
      channel
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'RESET_CHANNEL_MESSAGES',
      statusCode: 500
    });
  }
};

export const resetMessages = async(channels) =>
  Promise.all(
    channels.map((channel) => resetChannelMessages(channel))
  );

export const getUser = async (uuid) => {
  try {
    const pubnub = init(uuid);
    const { data } = await pubnub.objects.getUUIDMetadata();
    return data;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_USER',
      statusCode: 400
    });
  }
};

export const getChannel = async ({ channelGroup, channelId }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    console.log(channelGroup, channelId);
    const { data } = await pubnub.objects.getChannelMetadata({
      channel: channelId,
      include: {
        customFields: true
      },
      filter: `custom.channelGroup == '${channelGroup}'`
    });
    return data;
  } catch (e) {
    console.log(e);
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_CHANNEL',
      statusCode: 400
    });
  }
};

const getUserPage = async ({ channelGroup, nextPage }) => {
  const pubnub = init(ADMIN_UUID);
  return await pubnub.objects.getAllUUIDMetadata({
    include: {
      totalCount: true,
      customFields: true
    },
    limit: USER_COUNT,
    page: nextPage ? {
      next: nextPage
    } : undefined,
    filter: `custom.channelGroup == '${channelGroup}'`
  });
};

export const getUsers = async (channelGroup) => {
  try {
    let users = [];
    let nextPage = undefined;
    do {
      const {
        data: newUsers,
        next
      } = await getUserPage({ channelGroup, nextPage });
      if (!newUsers || !newUsers.length) {
        break;
      }
      nextPage = next;
      users = [...newUsers, ...users];
    } while (nextPage);
    return users;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_USERS',
      statusCode: 500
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
    count: MESSAGE_HISTORY_COUNT
  });
};

export const getChannelMessages = async (channelId) => {
  try {
    let messages = [];
    let startTimeToken = 0;
    do {
      const {
        messages: newMessages,
        startTimeToken: newStartTimeToken
      } = await getMessages({ channelId, startTimeToken });
      startTimeToken = newStartTimeToken;
      messages = newMessages.concat(messages);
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

const uploadCsv = ({ key, csv }) => new Promise((y, n) =>
  s3.upload({
    Bucket: process.env.CHAT_S3_BUCKET,
    Body: csv,
    ContentType: 'text/csv',
    Key: key
  }, (err, data) =>
    (err) ? n(err) : y(data)
  )
);

const getSignedUrl = (key) => new Promise((y, n) =>
  s3.getSignedUrl('getObject', {
    Bucket: process.env.CHAT_S3_BUCKET,
    Key: key,
    Expires: 60
  }, (err, url) =>
    (err) ? n(err) : y(url)
  )
);

export const createChannelMessagesCsv = async ({ channel, messages, users }) => {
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
        'senderAvatar'
      ]
    });
    const csv = json2csv.parse(
      messages.map(({ timetoken, entry, meta }) => {
        const sender = users.find((user) => user.id === meta.senderUuid);
        const message = {
          date: moment(timetoken / 10000).format('MM/DD/YYYY h:mm:ss a'),
          senderId: meta.senderUuid,
        };
        if (sender) {
          message.senderName = sender.name;
          message.senderEmail = sender.email || '';
          message.senderRole = (sender.custom || {}).sponsor ? 'Sponsor' : 'Guest';
          message.senderAvatar = (sender.custom || {}).avatar || '';
        }
        if (entry.file) {
          message.type = 'attachment';
          message.text = entry.message.text;
          message.attachment = pubnub.getFileUrl({ 
            channel: channel.id,
            id: entry.file.id,
            name: entry.file.name
          });
        } else {
          message.type = 'message';
          message.text = entry.text;
        }
        return message;
      })
    );
    const key = `${channel.name.toLowerCase().split(' ').join('-')}-${moment().format('YYYY-MM-DD')}.csv`;
    await uploadCsv( { key, csv });
    return await getSignedUrl(key);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_CREATE_CHANNEL_MESSAGES_CSV',
      statusCode: 500
    });
  }
};

export const getUserByEmail = async ({ accountName, email }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    const { data } = await pubnub.objects.getAllUUIDMetadata({
      include: {
        customFields: true
      },
      filter: `custom.channelGroup == '${accountName}' && email == '${email}'`
    });
    return (data || [])[0];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_GET_USER_BY_EMAIL',
      statusCode: 400
    });
  }
};

export const setUserMeta = async ({ uuid, name, email, avatar, accountName, sponsor }) => {
  try {
    const pubnub = init(uuid);
    await pubnub.objects.setUUIDMetadata({
      data: {
        name,
        email,
        custom: {
          avatar,
          channelGroup: accountName,
          sponsor
        }
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHAT_SET_USER_META',
      statusCode: 500
    });
  }
};

export const removeMessage = async ({ channelId, timeToken }) => {
  try {
    const pubnub = init(ADMIN_UUID);
    await pubnub.deleteMessages({
      channel: channelId,
      start: `${timeToken.substring(0, timeToken.length - 5)}${+timeToken.substr(timeToken.length - 5) - 1}`,
      end: timeToken
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_MESSAGE',
      statusCode: 400
    });
  }
};