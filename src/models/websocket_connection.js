import Sequelize from 'sequelize';
import database from '../lib/database.js';

const WebsocketConnection = database.define('websocket_connection', {
  connectionId: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  groupName: Sequelize.STRING,
  createdAt: Sequelize.DATE,
  domainName: Sequelize.STRING,
  expires: Sequelize.DATE,
  stage: Sequelize.STRING,
});

export default WebsocketConnection;
