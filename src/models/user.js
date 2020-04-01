import _ from 'lodash';
import Sequelize from 'sequelize';
import database from '../lib/database.js';
import * as security from '../lib/security';
import Plan from './plan';

const User = database.define('auth_user', {
  id: {
    type: Sequelize.INTEGER,
    field: 'userId',
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: Sequelize.STRING
  },
  email: {
    type: Sequelize.STRING,
    unique: true,
    allowNull: false
  },
  accountName: {
    type: Sequelize.STRING,
    unique: true,
    allowNull: true
  },
  eventCode: {
    type: Sequelize.STRING,
    unique: true,
    allowNull: true
  },
  phoneNumber: {
    type: Sequelize.BIGINT,
    unique: true,
    allowNull: true
  },
  countryCode: {
    type: Sequelize.STRING,
    allowNull: true
  },
  password: {
    type: Sequelize.CHAR(255),
    allowNull: false
  },
  salt: {
    type: Sequelize.CHAR(64),
    allowNull: false
  },
  active: {
    type: Sequelize.BOOLEAN(),
    allowNull: false,
    defaultValue: false
  },
  logo: {
    type: Sequelize.STRING,
    allowNull: true
  },
  planId: {
    type: Sequelize.INTEGER
  },
  socialId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  provider: {
    type: Sequelize.STRING,
    allowNull: true
  },
  revision: {
    type: Sequelize.INTEGER
  }
}, {
  freezeTableName: true,
  createdAt: 'date_created',
  updatedAt: 'date_updated'
});

User.prototype.verifyPassword = function(password) {
  return security.hashPassword(password, this.salt)
    .then(passwordHash => (passwordHash === this.password));
};

User.prototype.toJSON = function() {
  return _.omit(this.get(), ['password', 'salt']);
};

User.prototype.token = function() {
  return _.pick(this.get(), ['id', 'revision']);
};

export default User;

User.belongsTo(Plan, {foreignKey: 'planId'});
