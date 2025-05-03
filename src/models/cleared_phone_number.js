import Sequelize from 'sequelize';
import database from '../lib/database.js';
import PollVoter from './poll_voter.js';
import User from './user.js';

const ClearedPhoneNumber = database.define('cleared_phone_number', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  voterId: {
    type: Sequelize.STRING,
    references: {
      model: 'poll_voter',
      key: 'voterId',
    },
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
ClearedPhoneNumber.belongsTo(PollVoter, { foreignKey: 'voterId' });

export default ClearedPhoneNumber;
