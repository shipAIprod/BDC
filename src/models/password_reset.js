import Sequelize from 'sequelize';
import database from '../lib/database';
import User from './user';

const PasswordReset = database.define('password_reset', {
  userId: Sequelize.INTEGER,
  resetCode: Sequelize.STRING,
  expireDate: Sequelize.DATE,
  valid: { type: Sequelize.BOOLEAN, defaultValue: true },
});

User.hasMany(PasswordReset, {foreignKey: 'userId'});

export default PasswordReset;
