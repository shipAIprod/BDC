'use strict';

import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';
import Notification from './notification';

let UserNotification = database.define('user_notification', {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: Sequelize.INTEGER
  },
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
  timestamps: false
});

User.hasMany(UserNotification, {foreignKey: 'userId'});
UserNotification.hasOne(Notification, {foreignKey: 'id'});


export default UserNotification;
