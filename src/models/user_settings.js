import Sequelize from 'sequelize';
import database from '../lib/database.js';

let UserSettings = database.define('user_settings', {
  userId: {
    type: Sequelize.INTEGER,
    unique: true,
    allowNull: false,
  },
  stripeCustomerId: {
    type: Sequelize.STRING,
  },
  phoneSID: {
    type: Sequelize.STRING,
  },
  activatingDate: {
    type: Sequelize.DATE,
    defaultValue: Sequelize.NOW
  },
  UTCOffset: {
    type: Sequelize.FLOAT,
    allowNull: false,
    defaultValue: 0,
  }
});

export default UserSettings;
