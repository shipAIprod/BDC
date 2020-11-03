import BallotError from '../errors/BallotError';
import pubnub from './pubnub';

export const createChannel = async ({ channelId, channelGroup }) => {
  return new Promise((y, n) => {
    pubnub.channelGroups.addChannels(
      {
        channels: [ channelId ],
        channelGroup
      },
      (status) => {

        if (status.error) {
          return n(new BallotError({
            message: 'Failed to create a channel',
            id: 'CREATE_CHANNEL',
            statusCode: 500
          }));
        }
        y();
      }
    );
  });
};

export const setChannelMeta = async ({ name, channelId, description, channelGroup }) => {
  return new Promise((y, n) => {
    pubnub.objects.setChannelMetadata({
      channel: channelId,
      data: {
        name,
        description,
        custom: {
          channelGroup
        }
      }
    }, (status) => {
      if (status.error) {
        return n(new BallotError({
          message: 'Failed to set Metadata for the channel',
          id: 'CREATE_CHANNEL',
          statusCode: 500
        }));
      }
      y();
    });
  });
};

const removeChannelMetadata = (channel) => {
  return new Promise((y, n) => {
    pubnub.objects.removeChannelMetadata({
      channel
    }, (status) => {
      if (status.error) {
        return n(new BallotError({
          message: 'Failed to remove channel metadata',
          id: 'REMOVE_CHANNEL_METADATA',
          statusCode: 500
        }));
      }
      y();
    });
  });
}

const removeChannelFromGroup = ({ channelId, channelGroup }) => {
  return new Promise((y, n) => {
    pubnub.channelGroups.removeChannels({
      channels: [channelId],
      channelGroup
    }, (status) => {
      if (status.error) {
        return n(new BallotError({
          message: 'Failed to remove channel from channel group',
          id: 'REMOVE_CHANNEL',
          statusCode: 500
        }));
      }
      y();
    });
  });
}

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