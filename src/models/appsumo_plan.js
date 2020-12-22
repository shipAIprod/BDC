import Sequelize from 'sequelize';
import database from '../lib/database';

const AppSumoPlan = database.define('appsumo_plan', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  numCodes: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  numUsers: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  responses: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  participants: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  price: {
    type: Sequelize.INTEGER,
    allowNull: false
  }
}, {
  timestamps: true
});

export default AppSumoPlan;
