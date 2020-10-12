const clients = require('socket.io-emitter')({
  host: process.env.CACHE_URL || 'localhost',
  port: process.env.CACHE_PORT || 6379
});
const websocketLib = require('../lib/websocket');
const Sentry = require('@sentry/node');

clients.redis.on('error', onError);

function onError(err) {
  console.log('broadcast error', err);
}

const broadcast = async (resource, instance, event, data) => {
  try {
    console.log('broadcast', resource, instance, event);
    clients.of('/' + resource).in(instance).emit(event, data);
    await websocketLib.broadcast({
      resourceType: `/${resource}`,
      resourceId: instance,
      eventName: event,
      payload: data
    });
  } catch (e) {
    if (process.env.NODE_ENV !== 'local') {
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
  }
};

module.exports = {
  broadcast
};
