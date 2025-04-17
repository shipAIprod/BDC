'use strict';

import Sequelize from 'sequelize';
import database from '../lib/database.js';

const UserNotification = database.define('user_notification', {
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
});

export default UserNotification;
