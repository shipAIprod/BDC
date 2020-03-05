import SocketServer from 'socket.io';
import clients from './clients';
import interServerCom from 'socket.io-redis';

const rt = new SocketServer();
rt.adapter(interServerCom({
  host: process.env.CACHE_URL,
  port: process.env.CACHE_PORT
}));

clients.setup(rt, {
  pingInterval: 10000,
  pingTimeout: 5000
});

export default function(server) {
  rt.attach(server);
}
