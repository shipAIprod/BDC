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
  }
});

export default UserSettings;
