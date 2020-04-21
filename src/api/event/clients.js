import AceController from '../../controllers/ace/event';

let server = null;
let rooms = {};
const supportedResourceTypes = {
  '/poll': ['newActive', 'change', 'results', 'feedback'],
  '/OATemplate': ['newActive'],
  '/ACEPoll': ['roomName', 'noAccount', 'newActive', 'stopped', 'activate', 'results'],
};

function logger(message) {
  if(process.env.NODE_ENV !== 'prod') {
    return console.log(message);
  }
}

function setup(sServer = null) {
  if (!sServer) {
    throw new Error('Server required to initialize');
  }
  server = sServer;

  // Setup namespaces for supportedResourceTypes
  for(const resourceType in supportedResourceTypes) {
    server.of(resourceType).on('connect', subscriptionSetup);
  }
}

function subscriptionSetup(socket) {
  rooms = socket.adapter.rooms;
  if (socket.adapter.nsp.name === '/ACEPoll') {
    return AceController.subscriptionSetup(socket);
  }
  socket.on('register', (resourceIds) => {
    if(!resourceIds ||
       !Array.isArray(resourceIds)) {
      logger('Missing resourceIds');
      return;
    }
    let resourceId = null;
    for(const index in resourceIds) {
      resourceId = resourceIds[index];
      if(!resourceId ||
         ['string', 'number'].indexOf(typeof resourceId) === -1) {
        logger('Invalid resourceId');
        continue;
      }
      logger(`Client ${socket.id} joining ${resourceId}`);
      socket.join(resourceId);
    }
  });
  socket.on('deregister', (resourceIds) => {
    if(!resourceIds ||
       !Array.isArray(resourceIds)) {
      logger('Missing resourceIds');
      return;
    }
    let resourceId = null;
    for(const index in resourceIds) {
      resourceId = resourceIds[index];
      if(!resourceId ||
         ['string', 'number'].indexOf(typeof resourceId) === -1) {
        logger('Invalid resourceId');
        continue;
      }
      logger(`Client ${socket.id} leaving ${resourceId}`);
      socket.leave(resourceId);
    }
  });
  socket.on('error', (err) => {
    console.log('Socket.IO Error', err);
  });
}

function broadcast(resourceType, resourceId, event, message) {
  if(!server) {
    throw new Error('Server is not ready');
  } else if (typeof resourceType !== 'string' ||
    ['string', 'number'].indexOf(typeof resourceId) === -1 ||
    typeof event !== 'string' ||
    typeof message === 'undefined') {
    console.log('broadcast', resourceType, resourceId, event, message);
    throw new Error('Missing parameters');
  } else if (!supportedResourceTypes[resourceType] ||
    supportedResourceTypes[resourceType].indexOf(event) === -1) {
    throw new Error('Unsupported resourceType / event');
  }

  console.log('Broadcast to clients:', resourceType, resourceId, event);
  server.of(resourceType).in(resourceId).emit(event, message);
}

const getRooms = async (resourceType, roomList) => {
  try {
    return new Promise((resolve, reject) => {
      if (roomList) {
         return resolve(Object.keys(roomList).filter(key => key.indexOf(`${resourceType}#`) === -1));
      }
      server.of('/ACEPoll').adapter.allRooms((err, rooms) => {
        if (err) return reject(err);
        resolve(rooms);
      });
    });
  } catch(error) {
    return [];
  }
};

export default {
  setup,
  broadcast,
  getRooms
};
