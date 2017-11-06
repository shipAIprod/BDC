import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Template from './template';

let OnAirSchedule = database.define('on_air_schedule', {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: Sequelize.INTEGER,
    autoIncrement: false
  },
  templateId: {
    type: Sequelize.INTEGER,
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
