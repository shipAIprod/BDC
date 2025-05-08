import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user.js';

const ClearedPhoneNumber = database.define('cleared_phone_number', {
  voterId: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  phoneNumber: {
    type: Sequelize.BIGINT,
  },
  userId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
});

ClearedPhoneNumber.belongsTo(User, {
  foreignKey: 'userId',
});

export default ClearedPhoneNumber;
