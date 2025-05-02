import Sequelize from 'sequelize';
import database from '../lib/database.js';
import PollVoter from './poll_voter.js';
import Poll from './poll.js';
import PollOption from './poll_option.js';

const VoteLog = database.define('vote_log', {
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
  voteId: Sequelize.STRING,
  accountName: Sequelize.STRING,
  answer: Sequelize.STRING,
  dateTime: Sequelize.STRING,
  endTimeStamp: Sequelize.STRING,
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
  startTimeStamp: Sequelize.STRING,
  weight: Sequelize.INTEGER,
});

VoteLog.belongsTo(PollVoter, { foreignKey: 'voterId' });
VoteLog.belongsTo(Poll, { foreignKey: 'pollId' });
VoteLog.belongsTo(PollOption, { foreignKey: 'optionId' });

export default VoteLog;
