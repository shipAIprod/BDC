import SNS from '../aws/sns';
import BallotError from '../../lib/errors/BallotError';

const actions = {
  newActive: 'setNewActivePoll',
  change: 'updatePollSettings',
  results: 'setResults',
  feedback: 'setFeedback'
};

const broadcast = async ({ resourceType, resourceId, eventName, payload }) => {
  try {
    console.log('broadcast', process.env.WSS_BROADCAST_SNS_TOPIC, resourceType, resourceId, eventName, payload);
    await SNS.publish({
      topic: process.env.WSS_BROADCAST_SNS_TOPIC,
      message: {
        groupName: `${resourceType}:${resourceId}`,
        data: {
          action: actions[eventName] || eventName,
          payload
        }
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_BROADCAST',
      statusCode: 500
    });
  }
};

export default {
  broadcast
};