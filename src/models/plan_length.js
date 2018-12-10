import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';

let PlanLength = database.define('plan_length', {
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  }
}, {
  timestamps: false,
});

Plan.belongsTo(PlanLength, {foreignKey: 'lengthId'});

export default PlanLength;
