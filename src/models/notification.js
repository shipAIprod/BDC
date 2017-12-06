'use strict';

import Sequelize from 'sequelize';
import database from '../lib/database.js';

let Notification = database.define('notification', {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: Sequelize.INTEGER
  },
  text: Sequelize.STRING,
  url: Sequelize.STRING
}, {
  timestamps: false
});

export default Notification;
