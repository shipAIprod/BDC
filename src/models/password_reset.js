import Sequelize from 'sequelize';
import database from '../lib/database.js'
import User from './user';

let PasswordReset = database.define('password_reset', {
  userId: Sequelize.INTEGER,
  resetCode: Sequelize.STRING,
  expireDate: Sequelize.DATE,
  valid: { type: Sequelize.BOOLEAN, defaultValue: true },
});

User.hasMany(PasswordReset, {foreignKey: 'userId'});

export default PasswordReset;
