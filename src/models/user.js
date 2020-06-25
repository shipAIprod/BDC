import _ from 'lodash';
import Sequelize from 'sequelize';
import database from '../lib/database.js';
import * as security from '../lib/security';
import Plan from './plan';
import phoneNumber from '../controllers/user/phoneNumber';
import * as userLib from '../lib/users';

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
  },
  ownerUserId: {
    type: Sequelize.DataTypes.VIRTUAL,
    get() {
      return this.id;
    }
  },
  formattedPhoneNumber: {
    type: Sequelize.DataTypes.VIRTUAL,
    get() {
      return phoneNumber.format(this.phoneNumber, this.countryCode);
    }
  }
}, {
  freezeTableName: true,
  createdAt: 'date_created',
  updatedAt: 'date_updated'
});

User.prototype.verifyPassword = function(password) {
  return security.hashPassword(password, this.salt)
    .then((passwordHash) => (passwordHash === this.password));
};

User.prototype.toJSON = function() {
  // const copy = _.omit(this.get(), ['password', 'salt', 'plan', 'groups']);
  // copy.isAdmin = this.isAdmin();
  // copy.isFreeAccount = this.isFreeAccount();
  return userLib.toJSON(this.get());
};

User.prototype.isAdmin = function() {
  return this.groups && this.groups.some((group) => group.isAdmin);
};

User.prototype.isFreeAccount = function() {
  return this.plan.isFree;
};

User.prototype.token = function() {
  return _.pick(this.get(), ['id', 'revision']);
};

export default User;

User.belongsTo(Plan, {foreignKey: 'planId'});
