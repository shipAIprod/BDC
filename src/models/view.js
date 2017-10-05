import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';

let View = database.define('view', {
  viewId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: Sequelize.INTEGER,
  type: {
    type: Sequelize.STRING,
    defaultValue: 'play'
  },
  name: Sequelize.STRING,
  isDeleted: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: false
});

User.hasMany(View, {foreignKey: 'userId'});

export default View;
