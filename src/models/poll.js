import Sequelize from 'sequelize';
import database from '../lib/database.js'
import User from './user';

let Poll = database.define('poll', {
  userId: Sequelize.INTEGER,
  isActive: Sequelize.BOOLEAN,
  stopDate: Sequelize.DATE,
  isDeleted: Sequelize.BOOLEAN
});

User.hasMany(Poll, {foreignKey: 'userId'});

export default Poll;
