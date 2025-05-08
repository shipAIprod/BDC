import Sequelize from 'sequelize';
import database from '../lib/database.js';

const PlanFeature = database.define('plan_feature', {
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
  },
});

export default PlanFeature;
