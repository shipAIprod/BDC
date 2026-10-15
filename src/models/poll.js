import Sequelize from 'sequelize';
import database from '../lib/database.js';

const Poll = database.define('poll', {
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
  type: Sequelize.ENUM('poll', 'qa', 'wordCloud', 'ranking'),
  position: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 1,
  },
  revision: Sequelize.INTEGER,
  label: Sequelize.STRING,
  engagementTemplateId: Sequelize.STRING,
  pollGroupId: {
    type: Sequelize.STRING,
    references: {
      model: 'poll_group',
      key: 'id',
    },
  },
  folderId: {
    type: Sequelize.STRING,
    references: {
      model: 'engagement_folder',
      key: 'id',
    },
  },
  whitelistId: {
    type: Sequelize.STRING,
    references: {
      model: 'whitelist',
      key: 'id',
    },
  },
  phoneNumber: Sequelize.STRING,
  brandingName: Sequelize.STRING,
  brandingImage: Sequelize.STRING,
  brandingLink: Sequelize.STRING,
  logo: Sequelize.STRING,
});

Poll.beforeUpdate((poll, options) => {
  if (options.fields.includes('position')) {
    poll.updatedAt = poll._previousDataValues.updatedAt;
  }
});

export default Poll;
