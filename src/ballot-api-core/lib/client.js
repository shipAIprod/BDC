import * as Sentry from '@sentry/node';
import * as websocketLib from './websocket';
import BallotError from '../../lib/errors/BallotError';

const actions = {
  newActive: 'setNewActivePoll',
  change: 'updatePollSettings',
  results: 'setResults',
  feedback: 'setFeedback',
};

export const broadcast = async ({ resource, instance, event, data }) => {
  try {
    const groupName = `/${resource}:${instance}`;
    const payload = {
      action: actions[event] || event,
      payload: data,
    };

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
              payload,
            }),
          ),
        ),
      ),
    );
  } catch (e) {
    console.log('broadcast error', e);
    if (process.env.AWS_SERVERLESS_STAGE !== 'local') {
      Sentry.configureScope((scope) => {
        scope.setTag('resourceType', resource);
        scope.setTag('resourceId', instance);
        scope.setTag('event', event);
        scope.setTag('message', data);
      });
      Sentry.captureException(e);
    } else {
      console.log('broadcast error', e);
    }
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_BROADCAST',
      statusCode: 500,
    });
  }
};
