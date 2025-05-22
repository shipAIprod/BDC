const websocketLib = require('./lib/websocket');
const snsLib = require('./lib/sns');
const errorHandler = require('./lib/errorHandler');
const websocket = require('./lib/websocket');
const response = require('./lib/response');

const onConnect = async (event) => {
  try {
    const {
      requestContext: {
        domainName,
        stage,
        connectionId
      }
    } = event;
    await websocketLib.onConnect({
      domainName,
      stage,
      connectionId
    });
    return response.success();
  } catch (e) {
    await errorHandler(e);
    return response.failure();
  }
};

const joinGroup = async (event) => {
  try {
    const {
      requestContext: {
        domainName,
        stage,
        connectionId
      },
      body
    } = event;
    const groupName = JSON.parse(body).groupName;
    await websocketLib.onConnect({
      domainName,
      stage,
      connectionId,
      groupName
    });
    return response.success();
  } catch (e) {
    await errorHandler(e);
    return response.failure();
  }
};

const leaveGroup = async (event) => {
  try {
    const {
      requestContext: {
        connectionId
      },
      body
    } = event;
    const groupName = JSON.parse(body).groupName;
    await websocketLib.leaveGroup({
      connectionId,
      groupName
    });
    return response.success();
  } catch (e) {
    await errorHandler(e);
    return response.failure();
  }
};

const onDisconnect = async (event) => {
  try {
    const {
      requestContext: {
        connectionId
      }
    } = event;
    await websocketLib.onDisconnect(connectionId);
    return response.success();
  } catch (e) {
    await errorHandler(e);
    return response.failure();
  }
};

const sendMessages = async (event) => {
  try {
    const {
      Records: [{
        body
      }]
    } = event;
    const {
      Message: message
    } = JSON.parse(body);
    const {
      payload,
      connections
    } = JSON.parse(message);

    // @todo: Stress test this (we will have up to 250 requests here)
    await Promise.allSettled(connections.map(({
      domainName,
      stage,
      connectionId
    }) =>
      websocketLib.message({
        domainName,
        stage,
        connectionId,
        payload
      })
    ))
    .then((promises) =>
      Promise.all(
        promises
        .filter((promise) => ((promise || {}).value || {}).deadConnection)
        .map((promise) => websocketLib.onDisconnect(promise.value.connectionId))
      )
    );
  } catch (e) {
    await errorHandler(e);
  }
};

const broadcast = async (event) => {
  try {
    const {
      Records: [{
        body
      }]
    } = event;
    const {
      Message: message
    } = JSON.parse(body);
    const {
      groupName,
      data
    } = JSON.parse(message);
    const batchLength = 250;
    const connections = await websocket.getConnections(groupName);
    const batches = [];
    while (connections.length) {
      batches.push(connections.splice(0, batchLength));
    }
    // @todo: Stress test this (in case of 2M clients, we have 8k requests here, theoretical max is 30k overall for SNS in this region)
    await Promise.all(batches.map((batch) =>
      snsLib.publish({
        message: {
          payload: data,
          connections: batch
        },
        topic: 'ballotWebsocketMessage'
      })
    ));
  } catch (e) {
    await errorHandler(e);
  }
};

module.exports = {
  onConnect,
  onDisconnect,
  joinGroup,
  leaveGroup,
  sendMessages,
  broadcast
};
