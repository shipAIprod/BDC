import AceController from '../../controllers/ace/event';
import websocketController from '../../controllers/websocket';
import * as Sentry from '@sentry/node';

let server = null;
let rooms = {};
const supportedResourceTypes = {
  '/pollGroup': ['change'],
  '/poll': ['newActive', 'change', 'results', 'feedback'],
  '/OATemplate': ['newActive'],
  '/ACEPoll': ['roomName', 'noAccount', 'newActive', 'stopped', 'activate', 'results'],
  '/user': [
    'feedback',
    'chatChannel',
    'resetChatMessages',
    'chatUser',
    'chatSettings',
    'stream',
    'pollGroup',
  ],
};

function logger(message) {
  if (process.env.NODE_ENV !== 'prod') {
    return console.log(message);
  }
}

function setup(sServer = null) {
  if (!sServer) {
    throw new Error('Server required to initialize');
  }
  server = sServer;

  // Setup namespaces for supportedResourceTypes
  for (const resourceType in supportedResourceTypes) {
    server.of(resourceType).on('connect', subscriptionSetup);
  }
}

function subscriptionSetup(socket) {
  rooms = socket.adapter.rooms;
  if (socket.adapter.nsp.name === '/ACEPoll') {
    return AceController.subscriptionSetup(socket);
  }
  socket.on('register', (resourceIds) => {
    if (!resourceIds || !Array.isArray(resourceIds)) {
      logger('Missing resourceIds');
      return;
    }
    let resourceId = null;
    for (const index in resourceIds) {
      resourceId = resourceIds[index];
      if (!resourceId || !['string', 'number'].includes(typeof resourceId)) {
        logger('Invalid resourceId');
        continue;
      }
      logger(`Client ${socket.id} joining ${resourceId}`);
      socket.join(resourceId);
    }
  });
  socket.on('deregister', (resourceIds) => {
    if (!resourceIds || !Array.isArray(resourceIds)) {
      logger('Missing resourceIds');
      return;
    }
    let resourceId = null;
    for (const index in resourceIds) {
      resourceId = resourceIds[index];
      if (!resourceId || !['string', 'number'].includes(typeof resourceId)) {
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

const broadcast = async (resourceType, resourceId, event, message) => {
  try {
    if (!server) {
      throw new Error('Server is not ready');
    }
    if (
      typeof resourceType !== 'string' ||
      !['string', 'number'].includes(typeof resourceId) ||
      typeof event !== 'string' ||
      typeof message === 'undefined'
    ) {
      throw new Error('Missing parameters');
    }
    if (
      !supportedResourceTypes[resourceType] ||
      !supportedResourceTypes[resourceType].includes(event)
    ) {
      throw new Error('Unsupported resourceType / event');
    }

    server.of(resourceType).in(resourceId).emit(event, message);
    await websocketController.broadcast({
      resourceType,
      resourceId,
      eventName: event,
      payload: message,
    });
  } catch (e) {
    if (process.env.NODE_ENV !== 'local') {
      Sentry.configureScope((scope) => {
        scope.setTag('resourceType', resourceType);
        scope.setTag('resourceId', resourceId);
        scope.setTag('event', event);
        scope.setTag('message', message);
      });
      Sentry.captureException(e);
    } else {
      console.log('broadcast error', e);
    }
  }
};

const getRooms = async (resourceType, roomList) => {
  try {
    return new Promise((resolve, reject) => {
      if (roomList) {
        return resolve(
          Object.keys(roomList).filter((key) => key.indexOf(`${resourceType}#`) === -1),
        );
      }
      server.of('/ACEPoll').adapter.allRooms((err, rooms) => {
        if (err) return reject(err);
        resolve(rooms);
      });
    });
  } catch (error) {
    return [];
  }
};

export default {
  setup,
  broadcast,
  getRooms,
};
