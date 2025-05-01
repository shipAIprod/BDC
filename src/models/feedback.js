import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user.js';
import Poll from './poll.js';

const Feedback = database.define(
  'feedback',
  {
    feedbackId: {
      type: Sequelize.UUID,
      primaryKey: true,
      defaultValue: Sequelize.UUIDV4,
    },
    accountId: Sequelize.BIGINT,
    accountIdType: Sequelize.STRING,
    author: Sequelize.STRING,
    authorEmail: Sequelize.STRING,
    authorName: Sequelize.STRING,
    isAnonymous: Sequelize.INTEGER,
    message: Sequelize.STRING,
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
  }
);

Feedback.belongsTo(User, { foreignKey: 'userId' });
Feedback.belongsTo(Poll, { foreignKey: 'pollId' });
export default Feedback;
