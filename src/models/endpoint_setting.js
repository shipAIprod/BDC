import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';

let EndpointSetting = database.define('endpoint_setting', {
  endpointId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: Sequelize.INTEGER,
  requireLogin: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: false
});

User.hasMany(EndpointSetting, {foreignKey: 'userId'});

export default EndpointSetting;
