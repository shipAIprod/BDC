import Sequelize from 'sequelize';
import database from '../lib/database.js';

const PlanLimit = database.define('plan_limit', {
  planId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  limitId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  value: {
    type: Sequelize.INTEGER,
    allowNull: false
  }
});

export default PlanLimit;
