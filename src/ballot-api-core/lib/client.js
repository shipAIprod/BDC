import Sentry from '@sentry/node';
import * as snsLib from '../lib/sns';
import BallotError from '../../lib/errors/BallotError';

const actions = {
  newActive: 'setNewActivePoll',
  change: 'updatePollSettings',
  results: 'setResults',
  feedback: 'setFeedback',
};

export const broadcast = async ({ resource, instance, event, data }) => {
  try {
    console.log('Environment:', process.env.NODE_ENV, 'AWS_REGION_ID:', process.env.AWS_REGION_ID);
    await snsLib.publish({
      message: {
        groupName: `/${resource}:${instance}`,
        data: {
          action: actions[event] || event,
          payload: data,
        },
      },
      topic: 'engage-events-staging',
    });
  } catch (e) {
    if (process.env.AWS_STAGE !== 'local') {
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
