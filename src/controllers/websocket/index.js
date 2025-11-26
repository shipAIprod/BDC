import BallotError from '../../lib/errors/BallotError';
import * as websocketLib from '../../ballot-api-core/lib/websocket';

const actions = {
  newActive: 'setNewActivePoll',
  change: 'updatePollSettings',
  results: 'setResults',
  feedback: 'setFeedback',
};

// Direct function to broadcast to a group
export const broadcastToGroup = async (groupName, data) => {
  try {
    // Get all connections for this group
    const connections = await websocketLib.getConnections(groupName);
    const batchLength = 250;
    const batches = [];

    // Split connections into batches
    while (connections.length) {
      batches.push(connections.splice(0, batchLength));
    }

    // Send messages to all connections in batches
    await Promise.all(
      batches.map((batch) =>
        Promise.all(
          batch.map(({ domainName, stage, connectionId }) =>
            websocketLib.message({
              domainName,
              stage,
              connectionId,
              payload: data,
            }),
          ),
        ),
      ),
    );
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_BROADCAST',
      statusCode: 500,
    });
  }
};

// Direct function to broadcast with resource and event
export const broadcast = async ({ resourceType, resourceId, eventName, payload }) => {
  try {
    console.log('broadcast', resourceType, resourceId, eventName);
    const groupName = `${resourceType}:${resourceId}`;
    const data = {
      action: actions[eventName] || eventName,
      payload,
    };

    await broadcastToGroup(groupName, data);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_BROADCAST',
      statusCode: 500,
    });
  }
};

// Direct function to send message to specific connections
export const sendToConnections = async (connections, payload) => {
  try {
    await Promise.allSettled(
      connections.map(({ domainName, stage, connectionId }) =>
        websocketLib.message({
          domainName,
          stage,
          connectionId,
          payload,
        }),
      ),
    ).then((promises) =>
      Promise.all(
        promises
          .filter((promise) => ((promise || {}).value || {}).deadConnection)
          .map((promise) => websocketLib.onDisconnect(promise.value.connectionId)),
      ),
    );
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_SEND_MESSAGES',
      statusCode: 500,
    });
  }
};

export default {
  broadcast,
  broadcastToGroup,
  sendToConnections,
};
