'use strict';

import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';
import Notification from './notification';

let UserNotification = database.define('user_notification', {
  userId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  notificationId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  state: Sequelize.BOOLEAN
}, {
  indexes: [{
    unique: true,
    fields: ['userId', 'notificationId']
  }]
});

User.hasMany(UserNotification, {foreignKey: 'userId'});
UserNotification.belongsTo(Notification, {foreignKey: 'notificationId'});

export default UserNotification;
