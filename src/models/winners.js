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
  accountId: Sequelize.INTEGER,
  email: Sequelize.STRING,
  name: Sequelize.STRING
}, {
  timestamps: false
});

User.hasMany(Winner, {foreignKey: 'accountId'});

export default Winner;
