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
  gamify: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  loginTemplate: {
    type: Sequelize.STRING,
    allowNull: true
  },
  leaderboardTemplate: {
    type: Sequelize.STRING,
    allowNull: true
  },
  leaderboardEnabled: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  gameName: {
    type: Sequelize.STRING,
    allowNull: true
  },
  logo: {
    type: Sequelize.STRING,
    allowNull: true
  },
  canGamify: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
}, {
  timestamps: false
});

User.hasMany(EndpointSetting, {foreignKey: 'userId'});

export default EndpointSetting;
