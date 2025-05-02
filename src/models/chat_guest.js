import Sequelize from 'sequelize';
import database from '../lib/database.js';
import ChatSetting from './chat_setting.js';
import AuthenticationUser from './authentication_user.js';

const ChatGuest = database.define('chat_guest', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: Sequelize.STRING,
    references: {
      model: 'authentication_users',
      key: 'userId',
    },
  },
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
ChatGuest.belongsTo(AuthenticationUser, { foreignKey: 'userId' });

export default ChatGuest;
