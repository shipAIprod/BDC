import * as websocketLib from './lib/websocket';
import * as snsLib from './lib/sns';
import errorHandler from './lib/errorHandler';
import * as websocket from './lib/websocket';

// Express route handler for /websocket/connect
const onHandShake = async (req, res) => {
  return {
    statusCode: 200,
    headers: {
      'Sec-WebSocket-Accept': req.headers['sec-websocket-key'], // Esto lo maneja API Gateway automáticamente
    },
  };
};

// Express route handler for /websocket/connect
const onConnect = async (req, res) => {
  try {
    console.log('OnConnect Received body:', req.body);
    
    const { domainName, stage, connectionId } = req.body;
    
    if (!connectionId || !domainName || !stage) {
      console.error('Missing required fields:', { connectionId, domainName, stage });
      return res.status(400).end();
    }

    await websocketLib.onConnect({
      domainName,
      stage,
      connectionId,
    });

    console.log('WebSocket connected successfully');
    
    // Asegurar headers específicos para API Gateway
    res.set({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    
    res.status(200).json({ statusCode: 200 });
    
  } catch (e) {
    console.error('Connection error:', e);
    await errorHandler(e);
    
    res.set({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    
    res.status(500).json({ statusCode: 500, error: 'Internal server error' });
  }
};

// Express route handler for /websocket/join
const joinGroup = async (req, res) => {
  try {
    const { domainName, stage, connectionId, groupName } = req.body;
    console.log('OnJoin Received body:', req.body);
    await websocketLib.onConnect({
      domainName,
      stage,
      connectionId,
      groupName,
    });
    res.json({ success: true });
  } catch (e) {
    await errorHandler(e);
    res.status(500).json({ success: false, error: e.message });
  }
};

// Express route handler for /websocket/leave
const leaveGroup = async (req, res) => {
  try {
    const { connectionId, groupName } = req.body;
    console.log('OnLeave Received body:', req.body);
    await websocketLib.leaveGroup({
      connectionId,
      groupName,
    });
    res.json({ success: true });
  } catch (e) {
    await errorHandler(e);
    res.status(500).json({ success: false, error: e.message });
  }
};

// Express route handler for /websocket/disconnect
const onDisconnect = async (req, res) => {
  try {
    const { connectionId } = req.body;
    console.log('OnDisconnect Received body:', req.body);
    await websocketLib.onDisconnect(connectionId);
    res.json({ success: true });
  } catch (e) {
    await errorHandler(e);
    res.status(500).json({ success: false, error: e.message });
  }
};

// Express route handler for /websocket/messages
const sendMessages = async (req, res) => {
  try {
    const { payload, connections } = req.body;
    console.log('OnSendMessages Received body:', req.body);
    await Promise.allSettled(
      connections.map(({ domainName, stage, connectionId }) =>
        websocketLib.message({
          domainName,
          stage,
          connectionId,
          payload,
        }),
      ),
    ).then((promises) =>
      Promise.all(
        promises
          .filter((promise) => ((promise || {}).value || {}).deadConnection)
          .map((promise) => websocketLib.onDisconnect(promise.value.connectionId)),
      ),
    );
    res.json({ success: true });
  } catch (e) {
    await errorHandler(e);
    res.status(500).json({ success: false, error: e.message });
  }
};

// Express route handler for /websocket/broadcast
const broadcast = async (req, res) => {
  try {
    console.log('OnBroadcast Received body:', req.body);
    const { groupName, data } = req.body;
    const batchLength = 250;
    const connections = await websocket.getConnections(groupName);
    const batches = [];
    while (connections.length) {
      batches.push(connections.splice(0, batchLength));
    }
    await Promise.all(
      batches.map((batch) =>
        snsLib.publish({
          message: {
            payload: data,
            connections: batch,
          },
          topic: 'ballotWebsocketMessage',
        }),
      ),
    );
    res.json({ success: true });
  } catch (e) {
    await errorHandler(e);
    res.status(500).json({ success: false, error: e.message });
  }
};

export { onConnect, onDisconnect, joinGroup, leaveGroup, sendMessages, broadcast, onHandShake };
