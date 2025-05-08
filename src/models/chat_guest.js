import Sequelize from 'sequelize';
import database from '../lib/database.js';
import ChatSetting from './chat_setting.js';

const ChatGuest = database.define('chat_guest', {
  userId: Sequelize.STRING,
  chatId: {
    type: Sequelize.STRING,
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
});

ChatGuest.belongsTo(ChatSetting, { foreignKey: 'chatId' });

export default ChatGuest;
