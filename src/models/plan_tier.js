import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';

let PlanTier = database.define(
  'plan_tier',
  {
    name: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    displayName: {
      type: Sequelize.STRING,
      allowNull: false,
    },
  },
  {
    timestamps: false,
  }
);

Plan.belongsTo(PlanTier, { foreignKey: 'tierId' });

export default PlanTier;
