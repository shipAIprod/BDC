import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Plan from './plan';

let PlanUserStatus = database.define('plan_user_status', {
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  }
}, {
  timestamps: false,
});

Plan.belongsTo(PlanUserStatus, {foreignKey: 'userStatusId'});

export default PlanUserStatus;
