import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';

let PlanMediumConfig = database.define('plan_medium_config', {
  web: {
    type: Sequelize.BOOLEAN,
    allowNull: false
  },
  sms: {
    type: Sequelize.BOOLEAN,
    allowNull: false
  },
  twitter: {
    type: Sequelize.BOOLEAN,
    allowNull: false
  },
  chat: {
    type: Sequelize.BOOLEAN,
    allowNull: false
  }
}, {
  timestamps: false
});

Plan.belongsTo(PlanMediumConfig, { foreignKey: 'mediumId' });

export default PlanMediumConfig;
