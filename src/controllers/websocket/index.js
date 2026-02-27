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
    const connections = await websocketLib.getConnections(groupName);
    const connectionCount = connections.length;
    const logVerify = process.env.LOG_BROADCAST_VERIFY === '1' || process.env.LOG_BROADCAST_VERIFY === 'true';
    if (logVerify && connectionCount === 0 && groupName.startsWith('/poll:')) {
      console.warn('[Broadcast] group=%s has 0 connections - presentation may not be watching', groupName);
    }
    const batchLength = 250;
    const batches = [];

    while (connections.length) {
      batches.push(connections.splice(0, batchLength));
    }

    const results = await Promise.allSettled(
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
    const failed = results.filter((r) => r.status === 'rejected');
    if (failed.length > 0) {
      console.error('[Broadcast] group=%s connections=%d failed=%d errors=%s', groupName, connectionCount, failed.length, failed.map((f) => (f.reason && f.reason.message) || String(f.reason)).join('; '));
    }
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
