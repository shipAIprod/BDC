import Sequelize from 'sequelize';
import database from '../lib/database.js';

const PossibleEventCode = database.define('possible_event_code', {
  code: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  used: {
    type: Sequelize.BOOLEAN,
    allowNull: true
  }
}, {
  timestamps: false
});

export default PossibleEventCode;
