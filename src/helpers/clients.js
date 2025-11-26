import * as Sentry from '@sentry/node';
import SocketClient from 'socket.io-emitter';

import websocketLib from '../controllers/websocket';

const host = process.env.CACHE_URL;
const port = process.env.CACHE_PORT;

const clients = SocketClient({ host, port });

clients.redis.on('error', (err) => {
  console.log('Clients error:', err);
});

const broadcast = async (resource, instance, event, data) => {
  try {
    console.log('broadcast', resource, instance, event);
    clients.of(`/${resource}`).in(instance).emit(event, data);
    await websocketLib.broadcast({
      resourceType: `/${resource}`,
      resourceId: instance,
      eventName: event,
      payload: data,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'local') {
      Sentry.configureScope((scope) => {
        scope.setTag('resourceType', resource);
        scope.setTag('resourceId', instance);
        scope.setTag('event', event);
        scope.setTag('message', data);
      });
      Sentry.captureException(err);
    } else {
      console.log('broadcast error', err);
    }
  }
};

module.exports = {
  broadcast,
};
