import Sequelize from 'sequelize';
import database from '../lib/database.js';
import PollVoter from './poll_voter.js';

const VoterPoint = database.define('voter_point', {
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
  accountName: Sequelize.STRING,
  history: Sequelize.JSON,
  lastUpdatedAt: Sequelize.STRING,
  points: Sequelize.FLOAT,
  pollGroupsPoints: Sequelize.JSON,
});

VoterPoint.belongsTo(PollVoter, { foreignKey: 'voterId' });

export default VoterPoint;
