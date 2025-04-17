import Sequelize from 'sequelize';
import database from '../lib/database';

const PasswordReset = database.define('password_reset', {
  userId: Sequelize.INTEGER,
  resetCode: Sequelize.STRING,
  expireDate: Sequelize.DATE,
  valid: { type: Sequelize.BOOLEAN, defaultValue: true },
});

export default PasswordReset;
