import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';

let PlanLocation = database.define('plan_location', {
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  }
}, {
  timestamps: false,
});

Plan.belongsTo(PlanLocation, {foreignKey: 'locationId'});

export default PlanLocation;
