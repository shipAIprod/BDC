import * as websocketLib from './lib/websocket';
import * as snsLib from './lib/sns';
import errorHandler from './lib/errorHandler';
import * as websocket from './lib/websocket';

// Express route handler for /websocket/connect
const onHandShake = async (req, res) => {
  try {
    // For API Gateway WebSocket connections, we just need to return a 200
    // The actual WebSocket protocol upgrade is handled by API Gateway
    res.status(200).json({ 
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        message: 'Connected',
        status: 'success'
      })
    });
  } catch (e) {
    console.error('WebSocket handshake error:', e);
    res.status(500).json({ 
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        message: 'WebSocket handshake failed',
        error: e.message 
      })
    });
  }
};

// Express route handler for /websocket/connect
const onConnect = async (req, res) => {
  try {
    const { domainName, stage, connectionId } = req.body;
    await websocketLib.onConnect({
      domainName,
      stage,
      connectionId,
    });

    res.status(200).json({ success: true });
  } catch (e) {
    await errorHandler(e);
    res.status(500).json({ success: false, error: e.message });
  }
};

// Express route handler for /websocket/join
const joinGroup = async (req, res) => {
  try {
    const { domainName, stage, connectionId, groupName } = req.body;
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
