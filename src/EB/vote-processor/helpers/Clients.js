const clients = require('socket.io-emitter')({
  host: process.env.CACHE_URL || 'localhost',
  port: process.env.CACHE_PORT || 6379
});

clients.redis.on('error', onError);

function onError(err) {
  console.log('broadcast error', err);
}

function broadcast(resource, instance, event, data) {
  console.log('broadcast', resource, instance, event);
  clients.of('/' + resource).in(instance).emit(event, data);
}

module.exports = {
  broadcast
};
