import _ from 'lodash';
import Sequelize from 'sequelize';
import database from '../lib/database.js';
import * as security from '../lib/security';

let User = database.define('auth_user', {
  id: {
    type: Sequelize.INTEGER,
    field: 'userId',
    primaryKey: true,
    autoIncrement: true,
  },
  email: {
    type: Sequelize.STRING,
    unique: true,
    allowNull: false,
  },
  accountName: {
    type: Sequelize.STRING,
    unique: true,
    allowNull: false,
  },
  phoneNumber: {
    type: Sequelize.BIGINT,
    unique: true,
    allowNull: false,
  },
  password: {
    type: Sequelize.CHAR(255),
    allowNull: false,
  },
  salt: {
    type: Sequelize.CHAR(64),
    allowNull: false,
  },
  active: {
    type: Sequelize.BOOLEAN(),
    allowNull: false,
    defaultValue: false,
  },
}, {
  underscored: true,
  freezeTableName: true,
  createdAt: 'date_created',
  updatedAt: 'date_updated',
  instanceMethods: {
    verifyPassword(password) {
      return security.hashPassword(password, this.salt)
        .then(passwordHash => (passwordHash === this.password));
    },
    toJSON() {
      return _.omit(this.get(), ['password', 'salt']);
    },
    token() {
      return _.pick(this.get(), ['id']);
    },
  },
  classMethods: {},
});

export default User;
