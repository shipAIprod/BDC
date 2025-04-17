import Sequelize from 'sequelize';
import database from '../lib/database.js';

const MediumToken = database.define('medium_token', {
  userId: Sequelize.INTEGER,
  mediumId: Sequelize.INTEGER,
  token: Sequelize.STRING,
  secret: Sequelize.STRING,
  requestSecret: Sequelize.STRING,
  requestToken: Sequelize.STRING,
  expiryDate: Sequelize.INTEGER,
  externalUserId: {
    type: Sequelize.STRING,
    allowNull: true,
  }
}, {
  timestamps: false
});

export default MediumToken;
