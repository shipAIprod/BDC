import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Stream from './stream';

const PresetTrigger = database.define('preset_trigger', {
  type: {
    type: Sequelize.STRING,
    allowNull: false
  },
  metadata: {
    type: Sequelize.STRING,
    allowNull: false
  }
}, {
  timestamps: true
});

Stream.hasMany(PresetTrigger);
PresetTrigger.belongsTo(Stream);

export default PresetTrigger;
