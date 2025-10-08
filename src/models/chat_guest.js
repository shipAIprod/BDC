import Sequelize from 'sequelize';
import database from '../lib/database.js';

const ChatGuest = database.define('chat_guest', {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  chatId: {
    type: Sequelize.STRING,
    allowNull: false,
    references: {
      model: 'chat_setting',
      key: 'chatId',
    },
  },
  avatar: Sequelize.STRING,
  bio: Sequelize.STRING,
  email: Sequelize.STRING,
  externalId: Sequelize.STRING,
  facebookUrl: Sequelize.STRING,
  name: Sequelize.STRING,
  phone: Sequelize.STRING,
  sponsor: Sequelize.BOOLEAN,
  title: Sequelize.STRING,
  codeHash: Sequelize.STRING,
});

export default ChatGuest;
