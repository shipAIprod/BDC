import Sequelize from 'sequelize';
import database from '../lib/database.js';

const VoteLog = database.define('vote_log', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  voterId: Sequelize.STRING,
  voteId: Sequelize.STRING,
  accountName: Sequelize.STRING,
  answer: Sequelize.STRING,
  dateTime: Sequelize.DATE,
  endTimeStamp: Sequelize.DATE,
  optionId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll_option',
      key: 'id',
    },
  },
  points: Sequelize.INTEGER,
  pollId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll',
      key: 'id',
    },
  },
  startTimeStamp: Sequelize.DATE,
  weight: Sequelize.INTEGER,
});

export default VoteLog;
