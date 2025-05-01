import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';
import PollOption from './poll_option.js';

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

ActiveTwitterPoll.belongsTo(Poll, { foreignKey: 'pollId' });
ActiveTwitterPoll.belongsTo(PollOption, { foreignKey: 'optionId' });

export default ActiveTwitterPoll;
