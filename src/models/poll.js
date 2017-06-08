import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Poll = database.define('poll', {
  userId: Sequelize.INTEGER,
  isActive: Sequelize.BOOLEAN,
  isDeleted: Sequelize.BOOLEAN
});

export default Poll;
