import Sequelize from 'sequelize';
import database from '../lib/database.js';

const WebsocketConnection = database.define('websocket_connection', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  connectionId: Sequelize.STRING,
  groupName: Sequelize.STRING,
  createdAt: Sequelize.DATE,
  domainName: Sequelize.STRING,
  expires: Sequelize.DATE,
  stage: Sequelize.STRING,
});

export default WebsocketConnection;
