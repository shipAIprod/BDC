import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user.js';
import Whitelist from './whitelist.js';
import PollGroup from './poll_group.js';
import PollVoter from './poll_voter.js';
import Feedback from './feedback.js';

let Poll = database.define('poll', {
  userId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
  isActive: Sequelize.BOOLEAN,
  stopDate: Sequelize.DATE,
  isDeleted: Sequelize.BOOLEAN,
  type: Sequelize.ENUM('poll', 'qa', 'wordCloud'),
  position: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 1,
  },
  revision: Sequelize.INTEGER,
  label: Sequelize.STRING,
  anonymityEnabled: Sequelize.BOOLEAN,
  authenticationMethods: Sequelize.JSON,
  CMS_ON: Sequelize.BOOLEAN,
  created: Sequelize.BIGINT,
  FB_ON: Sequelize.BOOLEAN,
  generalLimit: Sequelize.INTEGER,
  generalLimitPeriod: Sequelize.STRING,
  isOptInEnabled: Sequelize.BOOLEAN,
  isScheduled: Sequelize.BOOLEAN,
  lastUpdated: Sequelize.STRING,
  optInText: Sequelize.STRING,
  options: Sequelize.JSON,
  pollGroupId: {
    type: Sequelize.STRING,
    references: {
      model: 'poll_group',
      key: 'id',
    },
  },
  phoneNumber: Sequelize.BIGINT,
  profanityFilterEnabled: Sequelize.BOOLEAN,
  question: Sequelize.STRING,
  schedule: Sequelize.JSON,
  SMS_ON: Sequelize.BOOLEAN,
  textReply: Sequelize.STRING,
  textReplyEnabled: Sequelize.INTEGER,
  TW_ON: Sequelize.BOOLEAN,
  WEB_ON: Sequelize.BOOLEAN,
  whitelistId: {
    type: Sequelize.STRING,
    references: {
      model: 'whitelist',
      key: 'id',
    },
  },
});

Poll.beforeUpdate((poll, options) => {
  if (options.fields.includes('position')) {
    poll.updatedAt = poll._previousDataValues.updatedAt;
  }
});

User.hasMany(Poll, { foreignKey: 'userId' });
Poll.belongsTo(User, { foreignKey: 'userId' });
Poll.belongsTo(Whitelist, { foreignKey: 'whitelistId' });
Poll.belongsTo(PollGroup, { foreignKey: 'pollGroupId' });
Poll.hasMany(PollVoter, { foreignKey: 'pollId' });
Poll.hasMany(Feedback, { foreignKey: 'pollId' });

export default Poll;
