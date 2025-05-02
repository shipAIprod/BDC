import Sequelize from 'sequelize';
import database from '../lib/database.js';
import AuthenticationUser from './authentication_user.js';

const PasswordResetCode = database.define('password_reset_code', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: Sequelize.STRING,
    references: {
      model: 'authentication_users',
      key: 'userId',
    },
  },
  resetCode: Sequelize.STRING,
  expireDate: Sequelize.DATE,
});

PasswordResetCode.belongsTo(AuthenticationUser, {
  foreignKey: 'userId',
});

export default PasswordResetCode;
