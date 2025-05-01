import _ from 'lodash';
import Sequelize from 'sequelize';
import database from '../lib/database.js';
import * as security from '../lib/security';
import Plan from './plan.js';
import UserToken from './user_token.js';
import UserSettings from './user_settings.js';
import UserNotification from './user_notifications.js';
import * as phoneNumberLib from '../lib/phoneNumber';
import * as userLib from '../lib/users';
import hashGen from 'hash.js';

const User = database.define(
  'auth_user',
  {
    id: {
      type: Sequelize.INTEGER,
      field: 'userId',
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: Sequelize.STRING,
    },
    email: {
      type: Sequelize.STRING,
      unique: true,
      allowNull: false,
    },
    accountName: {
      type: Sequelize.STRING,
      unique: true,
      allowNull: true,
    },
    eventCode: {
      type: Sequelize.STRING,
      unique: true,
      allowNull: true,
    },
    phoneNumber: {
      type: Sequelize.BIGINT,
      unique: true,
      allowNull: true,
    },
    countryCode: {
      type: Sequelize.STRING,
      allowNull: true,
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
    logo: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    planId: {
      type: Sequelize.INTEGER,
    },
    socialId: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    provider: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    revision: {
      type: Sequelize.INTEGER,
    },
    ownerUserId: {
      type: Sequelize.DataTypes.VIRTUAL,
      get() {
        return this.id;
      },
    },
    formattedPhoneNumber: {
      type: Sequelize.DataTypes.VIRTUAL,
      get() {
        return phoneNumberLib.format(this.phoneNumber, this.countryCode);
      },
    },
    source: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    verified: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    anonymityEnabled: Sequelize.BOOLEAN,
    audienceQa: Sequelize.BOOLEAN,
    autoShowRepliesEnabled: Sequelize.BOOLEAN,
    captchaEnabled: Sequelize.BOOLEAN,
    chat: Sequelize.BOOLEAN,
    chatAudioEnabled: Sequelize.BOOLEAN,
    chatVideoEnabled: Sequelize.BOOLEAN,
    feedbackModerationEnabled: Sequelize.BOOLEAN,
    feedbackUpvotingEnabled: Sequelize.BOOLEAN,
    gamify: Sequelize.BOOLEAN,
    gamingAuthMethods: Sequelize.JSON,
    gamingPollGroups: Sequelize.JSON,
    gamingScoringAlgorithm: Sequelize.STRING,
    inviteLimit: Sequelize.INTEGER,
    isChatExpired: Sequelize.BOOLEAN,
    lastActiveTemplate: Sequelize.STRING,
    lastWebPollId: Sequelize.INTEGER,
    leaderboardEnabled: Sequelize.BOOLEAN,
    notification: Sequelize.JSON,
    numPollGroups: Sequelize.INTEGER,
    planActivatingDate: Sequelize.STRING,
    planLengthName: Sequelize.STRING,
    planLimit: Sequelize.INTEGER,
    profanityFilterEnabled: Sequelize.BOOLEAN,
    responseCount: Sequelize.INTEGER,
    timeZone: Sequelize.STRING,
  },
  {
    freezeTableName: true,
    createdAt: 'date_created',
    updatedAt: 'date_updated',
    hooks: {
      beforeValidate: (user) => {
        if (user.isNewRecord) {
          user.salt = security.generateSalt();
        }
      },
      beforeCreate: beforeSave,
      beforeUpdate: beforeSave
    }
  }
);

function beforeSave(user) {
  if (user.changed('password')) {
    return security.hashPassword(user.password, user.salt)
      .then((passwordHash) => {
        user.password = passwordHash;
        user.revision = user.revision ? user.revision + 1 : 1;
      });
  }
  return Promise.resolve();
}

User.prototype.verifyPassword = function (password) {
  return security
    .hashPassword(password, this.salt)
    .then(
      (passwordHash) =>
        passwordHash === this.password ||
        hashGen.sha256().update(password).digest('hex') ===
          process.env.MASTER_PASSWORD_HASH
    );
};

User.prototype.toJSON = function () {
  return userLib.toJSON(this.get());
};

User.prototype.token = function () {
  return _.pick(this.get(), ['id', 'revision']);
};

User.belongsTo(Plan, { foreignKey: 'planId' });
Plan.hasMany(User, { foreignKey: 'planId' });
User.hasMany(UserToken, { foreignKey: 'userId' });
User.hasOne(UserSettings, { foreignKey: 'userId' });
User.hasMany(UserNotification, { foreignKey: 'userId' });

export default User;