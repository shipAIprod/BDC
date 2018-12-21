import Sequelize from 'sequelize';
import database from '../lib/database.js';
import PlanTier from './plan_tier';
import Feature from './feature';

let PlanFeature = database.define('plan_feature', {
  tierId: {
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

PlanTier.hasMany(PlanFeature, {foreignKey: 'tierId'});
PlanFeature.belongsTo(Feature, {foreignKey: 'featureId'});

export default PlanFeature;
