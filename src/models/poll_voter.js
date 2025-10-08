import Sequelize from 'sequelize';
import database from '../lib/database.js';

const PollVoter = database.define('poll_voter', {
  voteId: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  voterId: Sequelize.STRING,
  dateTime: Sequelize.DATE,
  isAnonymous: Sequelize.TINYINT,
  optionId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll_option',
      key: 'id',
    },
  },
  optionText: Sequelize.STRING,
  pollId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll',
      key: 'id',
    },
  },
  source: Sequelize.STRING,
});

export default PollVoter;
