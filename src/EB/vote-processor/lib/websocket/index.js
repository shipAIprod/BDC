const SNS = require('../aws/sns');
const BallotError = require('../BallotError');
const { aws: { broadcastSnsTopic } } = require('../../config');

const actions = {
  newActive: 'setNewActivePoll',
  change: 'updatePollSettings',
  results: 'setResults',
  feedback: 'setFeedback'
};

const broadcast = async ({ resourceType, resourceId, eventName, payload }) => {
  try {
    console.log('broadcast', resourceType, resourceId, eventName);
    await SNS.publish({
      topic: broadcastSnsTopic,
      message: {
        groupName: `${resourceType}:${resourceId}`,
        data: {
          action: actions[eventName] || eventName,
          payload
        }
      }
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'WEBSOCKET_BROADCAST',
      statusCode: 500
    });
  }
};

module.exports = {
  broadcast
};
