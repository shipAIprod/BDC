import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';
import Limit from './limit';


let PlanLimit = database.define('plan_limit', {
  planId: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
  limitId: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
  value: {
    type: Sequelize.INTEGER,
    allowNull: false,
  }
});

Plan.hasMany(PlanLimit, {foreignKey: 'planId'});
PlanLimit.belongsTo(Limit, {foreignKey: 'limitId'});
// Limit.hasMany(PlanLimit, {foreignKey: 'limitId'});


export default PlanLimit;
