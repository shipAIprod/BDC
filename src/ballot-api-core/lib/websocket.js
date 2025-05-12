const AWS = require('aws-sdk');
const util = require('util');
const ddb = require('./ddb');
const BallotError = require('./BallotError');
const tableName = 'websocket-connections';
const batchLength = 25;

const onConnect = async ({ domainName, stage, connectionId, groupName = 'public' }) => {
  try {
    await ddb.put({
      TableName: tableName,
      Item: {
        domainName,
        stage,
        connectionId,
        groupName,
        createdAt: Date.now(),
        expires: Math.floor((Date.now() + (1000 * 60 * 60 * 24 * 7)) / 1000)
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_ON_CONNECT',
      statusCode: 400
    });
  }
};

const getConnectionsById = async (connectionId) => {
  try {
    const {
      Items: connections
    } = await ddb.query({
      TableName: tableName,
      KeyConditionExpression: 'connectionId = :connectionId',
      ExpressionAttributeValues: {
        ':connectionId': connectionId
      }
    }).promise();
    return connections;
  } catch(e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_GET_CONNECTIONS_BY_ID',
      statusCode: 500
    });
  }
};

const onDisconnect = async (connectionId) => {
  try {
    const records = await getConnectionsById(connectionId);
    const deleteRequests = records.map(({ connectionId, groupName }) => ({
      DeleteRequest: {
        Key: {
          connectionId,
          groupName
        }
      }
    }));
    const batches = [];
    while(deleteRequests.length) {
      batches.push(deleteRequests.splice(0, batchLength));
    }
    await Promise.all(batches.map((batch) =>
      ddb.batchWrite({
        RequestItems: {
          [tableName]: batch
        }
      }).promise()
    ));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_ON_DISCONNECT',
      statusCode: 500
    });
  }
};

const leaveGroup = async ({ connectionId, groupName }) => {
  try {
    await ddb.delete({
      TableName : 'websocket-connections',
      Key: {
        connectionId,
        groupName
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_LEAVE_GROUP',
      statusCode: 500
    });
  }
};

const message = async ({ domainName, stage, connectionId, payload }) => {
  try {
    const apiGatewayManagementApi = new AWS.ApiGatewayManagementApi({
      apiVersion: '2018-11-29',
      endpoint: util.format(util.format('https://%s/%s', domainName, stage))
    });
    await apiGatewayManagementApi.postToConnection({
      ConnectionId: connectionId,
      Data: JSON.stringify(payload)
    }).promise();
  } catch (e) {
    if (e.statusCode === 410) {
      return {
        connectionId,
        deadConnection: true
      };
    }
    throw new BallotError({
      message: {
        _original: e,
        connectionId
      },
      id: 'WEBSOCKET_MESSAGE',
      statusCode: e.statusCode || 500
    });
  }
};

const getConnectionsByGroup = ({ groupName, startKey }) => {
  const params = {
    TableName: tableName,
    FilterExpression: 'groupName = :groupName',
    ExpressionAttributeValues: {
      ':groupName': groupName
    }
  };
  if (startKey) {
    params.ExclusiveStartKey = startKey;
  }
  return ddb.scan(params).promise();
};

const getConnections = async (groupName) => {
  try {
    let connections = [];
    let startKey = null;
    do {
      const {
        Items: records,
        LastEvaluatedKey
      } = await getConnectionsByGroup({
        groupName,
        startKey
      });
      startKey = LastEvaluatedKey;
      connections = connections.concat(records);
    } while(typeof startKey === 'string');
    return connections;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'WEBSOCKET_GET_CONNECTIONS',
      statusCode: 500
    });
  }
};

module.exports = {
  onConnect,
  onDisconnect,
  leaveGroup,
  message,
  getConnections
};
