import BallotError from '../errors/BallotError';
import pubnub from './pubnub';

export const createChannel = async ({ channelId, channelGroup }) => {
  try {
    return await pubnub.channelGroups.addChannels({
      channels: [ channelId ],
      channelGroup
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CREATE_CHANNEL',
      statusCode: 500
    });
  }
};

export const setChannelMeta = async ({ name, channelId, description, channelGroup }) => {
  try {
    return await pubnub.objects.setChannelMetadata({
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
      message: e,
      id: 'CREATE_CHANNEL',
      statusCode: 500
    });
  }
};

const removeChannelMetadata = async (channel) => {
  try {
    return await pubnub.objects.removeChannelMetadata({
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
    return await pubnub.channelGroups.removeChannels({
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

const resetChannelMessages = (channel) =>
  new Promise((y, n) => {
    pubnub.deleteMessages({
      channel
    }, (status) => {
      if (status.error) {
        return n(new BallotError({
          message: 'Failed to reset messages',
          id: 'REMOVE_CHANNEL',
          statusCode: 500
        }));
      }
      y();
    });
  })

export const resetMessages = async(channels) => {
  const promises = [];
  channels.forEach((channel) => {
    promises.push(resetChannelMessages(channel));
  });
  return Promise.all(promises);
}