import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';
import User from './user.js';

const ActivePollId = database.define('active_poll_id', {
  pollId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll',
      key: 'id',
    },
  },
  FB: Sequelize.BOOLEAN,
  SMS: Sequelize.BOOLEAN,
  TW: Sequelize.BOOLEAN,
  userId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
  WEB: Sequelize.BOOLEAN,
});

ActivePollId.belongsTo(Poll, { foreignKey: 'pollId' });
ActivePollId.belongsTo(User, { foreignKey: 'userId' });

export default ActivePollId;
