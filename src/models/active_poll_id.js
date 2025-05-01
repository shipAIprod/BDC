import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';
import User from './user.js';

const ActivePollId = database.define('active_poll_id', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  pollId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll',
      key: 'id',
    },
  },
  fb: Sequelize.BOOLEAN,
  sms: Sequelize.BOOLEAN,
  tw: Sequelize.BOOLEAN,
  userId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
  web: Sequelize.BOOLEAN,
});

ActivePollId.belongsTo(Poll, { foreignKey: 'pollId' });
ActivePollId.belongsTo(User, { foreignKey: 'userId' });

export default ActivePollId;
