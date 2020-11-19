import PubNub from 'pubnub';
import BallotError from '../errors/BallotError';
import { encrypt, decrypt } from '../crypto';

const ADMIN_UUID = 'excitem';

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
      message: JSON.stringify((e.status.errorData || {}).error) || 'Failed to create a channel',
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
      message: JSON.stringify((e.status.errorData || {}).error) || 'Failed to set Metadata for the channel',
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
      message: JSON.stringify((e.status.errorData || {}).error) || 'Failed to remove channel metadata',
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
      message: JSON.stringify((e.status.errorData || {}).error) || 'Failed to remove channel from channel group',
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
      message: JSON.stringify((e.status.errorData || {}).error) || 'Failed to get channel list',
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

export const setUserMeta = async ({ uuid, name, email, avatar, accountName, sponsor, code }) => {
  try {
    const pubnub = init(uuid);
    const { iv, content } = code ? encrypt(code) : {};
    await pubnub.objects.setUUIDMetadata({
      data: {
        name,
        email,
        custom: {
          avatar,
          channelGroup: accountName,
          sponsor,
          hashIv: iv,
          hashContent: content
        }
      }
    });
  } catch (e) {
    throw new BallotError({
      message: JSON.stringify((e.status.errorData || {}).error) || 'Failed to set user meta',
      id: 'CHAT_SET_USER_META',
      statusCode: 500
    });
  }
};

export const removeMessage = async ({ channelId, timeToken }) => {
  try {
    await pubnub.deleteMessages({
      channel: channelId,
      start: `${timeToken.substring(0, timeToken.length - 5)}${+timeToken.substr(timeToken.length - 5) - 1}`,
      end: timeToken
    });
  } catch (e) {
    throw new BallotError({
      message: JSON.stringify((e.status.errorData || {}).error) || 'Failed to remove message',
      id: 'REMOVE_MESSAGE',
      statusCode: 400
    });
  }
};

export const getCode = ({ hashIv: iv, hashContent: content }) => {
  try {
    if (!iv || !content) {
      throw new Error('missing code');
    }
    return decrypt({ iv, content }) || '';
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_SPONSOR_CODE',
      statusCode: 500
    });
  }
};