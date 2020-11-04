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

export const setChannelMeta = async ({ name, channelId, description, channelGroup }) => {
  try {
    await pubnub.objects.setChannelMetadata({
      channel: channelId,
      data: {
        name,
        description,
        custom: {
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