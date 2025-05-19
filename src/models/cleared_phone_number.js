import Sequelize from 'sequelize';
import database from '../lib/database.js';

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

export default ClearedPhoneNumber;
