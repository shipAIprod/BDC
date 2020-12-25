import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';

let PlanMedium = database.define('plan_medium', {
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
  }
}, {
  freezeTableName: true,
  timestamps: false
});

Plan.belongsTo(PlanMedium, { foreignKey: 'mediumId' });

export default PlanMedium;
