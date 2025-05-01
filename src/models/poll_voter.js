import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';
import PollOption from './poll_option.js';
import VoteLog from './vote_log.js';
import VoterPoint from './voter_point.js';

const PollVoter = database.define('poll_voter', {
  voterId: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV4,
  },
  voteId: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
  },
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

PollVoter.belongsTo(Poll, { foreignKey: 'pollId' });
PollVoter.belongsTo(PollOption, { foreignKey: 'optionId' });
PollVoter.hasMany(VoteLog, { foreignKey: 'voterId' });
PollVoter.hasMany(VoterPoint, { foreignKey: 'voterId' });

export default PollVoter;
