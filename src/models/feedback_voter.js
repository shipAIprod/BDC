import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Feedback from './feedback.js';
import PollVoter from './poll_voter.js';

const FeedbackVoter = database.define('feedback_voter', {
  voteId: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV4,
  },
  feedbackId: {
    type: Sequelize.UUID,
    references: {
      model: 'feedback',
      key: 'feedbackId',
    },
  },
  dateTime: Sequelize.DATE,
  voterId: {
    type: Sequelize.UUID,
    references: {
      model: 'poll_voter',
      key: 'voterId',
    },
  },
});

FeedbackVoter.belongsTo(Feedback, { foreignKey: 'feedbackId' });
FeedbackVoter.belongsTo(PollVoter, { foreignKey: 'voterId' });

export default FeedbackVoter;
