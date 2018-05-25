import Sequelize from 'sequelize';
import database from '../lib/database.js';

const UserTour = database.define('user_tour', {
  userId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  tour: {
    type: Sequelize.TEXT,
    allowNull: true
  }
}, {
  timestamps: true
});

export default UserTour;
