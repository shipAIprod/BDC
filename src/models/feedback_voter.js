import Sequelize from 'sequelize';
import database from '../lib/database.js';

const FeedbackVoter = database.define('feedback_voter', {
  voteId: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  feedbackId: {
    type: Sequelize.STRING,
    references: {
      model: 'feedback',
      key: 'feedbackId',
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  },
  dateTime: Sequelize.DATE,
  voterId: Sequelize.STRING,
});

export default FeedbackVoter;
