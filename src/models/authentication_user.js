import Sequelize from 'sequelize';
import database from '../lib/database.js';

const AuthenticationUser = database.define(
  'authentication_users',
  {
    userId: {
      type: Sequelize.UUID,
      primaryKey: true,
      defaultValue: Sequelize.UUIDV4,
    },
    accountName: Sequelize.STRING,
    birthday: Sequelize.STRING,
    email: Sequelize.STRING,
    externalToken: Sequelize.STRING,
    extras: Sequelize.JSON,
    lastLoginDate: {
      type: Sequelize.DATE,
    },
    loginWithoutPass: Sequelize.BOOLEAN,
    name: Sequelize.STRING,
    password: Sequelize.STRING,
    provider: Sequelize.STRING,
    tokenExpireDate: {
      type: Sequelize.DATE,
    },
  },
  {
    freezeTableName: true,
  }
);

export default AuthenticationUser;
