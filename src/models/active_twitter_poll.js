import Sequelize from 'sequelize';
import database from '../lib/database.js';

const ActiveTwitterPoll = database.define('active_twitter_poll', {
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
  optionId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll_option',
      key: 'id',
    },
  },
  hashtag: Sequelize.STRING,
});

export default ActiveTwitterPoll;
