import Sequelize from 'sequelize';
import database from '../lib/database.js';
import AuthenticationUser from './authentication_user.js';
import PollVoter from './poll_voter.js';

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
    type: Sequelize.STRING,
    references: {
      model: 'authentication_users',
      key: 'userId',
    },
  },
});

ClearedPhoneNumber.belongsTo(AuthenticationUser, {
  foreignKey: 'userId',
});
ClearedPhoneNumber.belongsTo(PollVoter, { foreignKey: 'voterId' });

export default ClearedPhoneNumber;
