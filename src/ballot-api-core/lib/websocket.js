import AWS from 'aws-sdk';
import util from 'util';
import WebsocketConnection from '../../models/websocket_connection';
import BallotError from './BallotError';
const batchLength = 25;

const onConnect = async ({ domainName, stage, connectionId, groupName = 'public' }) => {
  try {
    await WebsocketConnection.create({
      domainName,
      stage,
      connectionId,
      groupName,
      createdAt: new Date(),
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_ON_CONNECT',
      statusCode: 400,
    });
  }
};

const getConnectionsById = async (connectionId) => {
  try {
    const connections = await WebsocketConnection.findAll({
      where: { connectionId },
    });
    return connections.map((conn) => conn.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_GET_CONNECTIONS_BY_ID',
      statusCode: 500,
    });
  }
};

const onDisconnect = async (connectionId) => {
  try {
    await WebsocketConnection.destroy({
      where: { connectionId },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_ON_DISCONNECT',
      statusCode: 500,
    });
  }
};

const leaveGroup = async ({ connectionId, groupName }) => {
  try {
    await WebsocketConnection.destroy({
      where: {
        connectionId,
        groupName,
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_LEAVE_GROUP',
      statusCode: 500,
    });
  }
};

const message = async ({ domainName, stage, connectionId, payload }) => {
  try {
    console.log('🚀 ~ message ~ connectionId:', connectionId);
    console.log('🚀 ~ message ~ payload:', payload);

    const endpoint = util.format(util.format('https://%s/%s', domainName, stage));
    console.log('🚀 ~ message ~ endpoint:', endpoint);

    // Extract region from domain name (e.g., us-east-2 from execute-api.us-east-2.amazonaws.com)
    const region = domainName.split('.')[2];
    console.log('🚀 ~ message ~ region:', region);

    const apiGatewayManagementApi = new AWS.ApiGatewayManagementApi({
      apiVersion: '2018-11-29',
      endpoint,
      region,
    });

    await apiGatewayManagementApi
      .postToConnection({
        ConnectionId: connectionId,
        Data: JSON.stringify(payload),
      })
      .promise();
  } catch (e) {
    console.log('🚀 ~ message ~ ERROR:', e);
    if (e.statusCode === 410) {
      return {
        connectionId,
        deadConnection: true,
      };
    }
    throw new BallotError({
      message: {
        _original: e,
        connectionId,
      },
      id: 'WEBSOCKET_MESSAGE',
      statusCode: e.statusCode || 500,
    });
  }
};

const getConnectionsByGroup = async ({ groupName, offset = 0, limit = batchLength }) => {
  const params = {
    where: { groupName },
    limit,
    offset,
  };
  return WebsocketConnection.findAndCountAll(params);
};

const getConnections = async (groupName) => {
  try {
    let connections = [];
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      const { rows: records, count } = await getConnectionsByGroup({
        groupName,
        offset,
        limit: batchLength,
      });

      connections = connections.concat(records.map((conn) => conn.get({ plain: true })));
      offset += records.length;
      hasMore = offset < count;
    }

    return connections;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_GET_CONNECTIONS',
      statusCode: 500,
    });
  }
};

export const handleWebsocketEvent = (event) => {
  // ...implementation
};

export { onConnect, onDisconnect, leaveGroup, message, getConnections, getConnectionsById };
