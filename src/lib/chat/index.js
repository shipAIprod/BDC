import BallotError from '../errors/BallotError';
import pubnub from './pubnub';

export const createChannel = async ({ channelId, channelGroup }) => {
  try {
    await pubnub.channelGroups.addChannels({
      channels: [ channelId ],
      channelGroup
    });
  } catch (e) {
    throw new BallotError({
      message: (e.status.errorData || {}).message || 'Failed to create a channel',
      id: 'CREATE_CHANNEL',
      statusCode: 400
    });
  }
};

export const setChannelMeta = async ({ name, avatar, channelId, description, channelGroup }) => {
  try {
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
      message: (e.status.errorData || {}).message || 'Failed to set Metadata for the channel',
      id: 'SET_CHANNEL_META',
      statusCode: 400
    });
  }
};

const removeChannelMetadata = async (channel) => {
  try {
    await pubnub.objects.removeChannelMetadata({
      channel
    });
  } catch (e) {
    throw new BallotError({
      message: (e.status.errorData || {}).message || 'Failed to remove channel metadata',
      id: 'REMOVE_CHANNEL_METADATA',
      statusCode: 500
    });
  }
};

const removeChannelFromGroup = async ({ channelId, channelGroup }) => {
  try {
    await pubnub.channelGroups.removeChannels({
      channels: [channelId],
      channelGroup
    });
  } catch (e) {
    throw new BallotError({
      message: (e.status.errorData || {}).message || 'Failed to remove channel from channel group',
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
      message: (e.status.errorData || {}).message || 'Failed to get channel list',
      id: 'LIST_CHANNELS',
      statusCode: 400
    });
  }
};

const resetChannelMessages = async (channel) => {
  try {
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

export const removeMessage = async ({ channelId, timeToken }) => {
  try {
    await pubnub.deleteMessages({
      channel: channelId,
      start: timeToken.substring(0, timeToken.length - 5) + (+timeToken.substr(timeToken.length - 5) - 1 + ''),
      end: timeToken
    });
  } catch (e) {
    throw new BallotError({
      message: (e.status.errorData || {}).message || 'Failed to remove message',
      id: 'REMOVE_MESSAGE',
      statusCode: 400
    });
  }
};