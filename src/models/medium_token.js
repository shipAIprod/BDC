import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';
import Medium from './medium';

let MediumToken = database.define('medium_token', {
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

User.hasMany(MediumToken, {foreignKey: 'userId'});
Medium.hasMany(MediumToken, {foreignKey: 'mediumId'});

export default MediumToken;
