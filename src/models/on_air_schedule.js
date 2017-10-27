import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Template from './template';

let OnAirSchedule = database.define('on_air_schedule', {
  userId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  templateId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  showingDateTime: Sequelize.DATE
}, {
  timestamps: true
});

OnAirSchedule.belongsTo(Template, {
  foreignKey: 'templateId',
  targetKey: 'templateId'
});

export default OnAirSchedule;
