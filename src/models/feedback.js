import Sequelize from 'sequelize';
import database from '../lib/database.js';

const Feedback = database.define(
  'feedback',
  {
    feedbackId: {
      type: Sequelize.STRING,
      primaryKey: true,
    },
    accountId: Sequelize.BIGINT,
    accountIdType: Sequelize.STRING,
    author: Sequelize.STRING,
    authorEmail: Sequelize.STRING,
    authorName: Sequelize.STRING,
    hasReply: Sequelize.INTEGER,
    isAnonymous: Sequelize.INTEGER,
    message: Sequelize.STRING(1000),
    parentFeedbackId: {
      type: Sequelize.STRING,
      references: {
        model: 'feedback',
        key: 'feedbackId',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    pollId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'poll',
        key: 'id',
      },
    },
    receivedTimeStamp: Sequelize.DATE,
    source: Sequelize.STRING,
    starredTimeStamp: Sequelize.DATE,
    state: Sequelize.STRING,
    type: Sequelize.STRING,
    userId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'auth_user',
        key: 'userId',
      },
    },
    voteCount: Sequelize.INTEGER,
  },
  {
    freezeTableName: true,
  },
);

export default Feedback;
