import Sequelize from 'sequelize';
import database from '../lib/database.js';

const AuthenticationUser = database.define(
  'authentication_users',
  {
    userId: {
      type: Sequelize.STRING,
      primaryKey: true,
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
    picture: Sequelize.STRING,
    password: Sequelize.STRING,
    provider: Sequelize.STRING,
    tokenExpireDate: {
      type: Sequelize.DATE,
    },
    optIn: Sequelize.BOOLEAN,
  },
  {
    freezeTableName: true,
  }
);

export default AuthenticationUser;
