const clients = require('socket.io-emitter')({
  host: process.env.CACHE_URL || 'localhost',
  port: process.env.CACHE_PORT || 6379
});

function broadcast(resource, instance, event, data) {
  clients.of('/' + resource).in(instance).emit(event, data);
}

module.exports = {
  broadcast
};