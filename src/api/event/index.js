import SocketServer from 'socket.io';
import clients from './clients';
import interServerCom from 'socket.io-redis';

const rt = new SocketServer({
  transports: ['websocket', 'polling'],
  origin: '*:*'
});
rt.adapter(interServerCom({
  host: process.env.CACHE_URL,
  port: process.env.CACHE_PORT
}));

clients.setup(rt);

export default function(server) {
  rt.attach(server);
}
