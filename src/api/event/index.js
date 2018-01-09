import SocketServer from 'socket.io';
import clients from './clients';

const rt = new SocketServer();
clients.setup(rt, {
  pingInterval: 10000,
  pingTimeout: 5000,
  origins: ['*:*']
});

export default function(server) {
  rt.attach(server);
}