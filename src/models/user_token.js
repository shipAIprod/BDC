import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user.js';

const UserToken = database.define('user_token', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
  token: Sequelize.STRING,
  createdAt: Sequelize.STRING,
  expiresAt: Sequelize.STRING,
  producerMode: Sequelize.BOOLEAN,
  userTokenId: Sequelize.STRING,
});

UserToken.belongsTo(User, { foreignKey: 'userId' });

export default UserToken;
