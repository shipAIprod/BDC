import Sequelize from 'sequelize';
import database from '../lib/database.js'

let MediumToken = database.define('medium_token', {
  userId: Sequelize.INTEGER,
  mediumId: Sequelize.INTEGER,
  token: Sequelize.STRING,
  secret: Sequelize.STRING,
}, {
  timestamps: false
});

export default MediumToken;