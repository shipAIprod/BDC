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
    allowNull: true, // Allow null for ranking polls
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
  rankingData: {
    type: Sequelize.JSON,
    allowNull: true,
    comment: 'JSON field to store ranking poll vote data with optionId and order'
  },
});

export default PollVoter;
