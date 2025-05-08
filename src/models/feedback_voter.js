import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Feedback from './feedback.js';
import PollVoter from './poll_voter.js';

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
  },
  dateTime: Sequelize.DATE,
  voterId: Sequelize.STRING,
});

FeedbackVoter.belongsTo(Feedback, { foreignKey: 'feedbackId' });
FeedbackVoter.belongsTo(PollVoter, { foreignKey: 'voterId' });

export default FeedbackVoter;
