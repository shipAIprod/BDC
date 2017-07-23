import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';
import Feature from './feature';


let PlanFeature = database.define('plan_feature', {
  planId: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
  featureId: {
    type: Sequelize.INTEGER,
    allowNull: false,
  },
  isEnabled: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
  }
});

Plan.hasMany(PlanFeature, {foreignKey: 'planId'});
PlanFeature.belongsTo(Feature, {foreignKey: 'featureId'});
// Limit.hasMany(PlanLimit, {foreignKey: 'limitId'});


export default PlanFeature;
