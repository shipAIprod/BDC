import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';

let Winner = database.define('winner', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  winnerId: Sequelize.INTEGER,
  accountName: Sequelize.STRING,
  email: Sequelize.STRING
}, {
  timestamps: false
});

User.hasMany(View, {foreignKey: 'userId'});

export default View;
