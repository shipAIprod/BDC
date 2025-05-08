import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user.js';
import Whitelist from './whitelist.js';
import Poll from './poll.js';

const PollGroup = database.define('poll_group', {
  id: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  authenticationMethods: Sequelize.JSON,
  badgeImage: Sequelize.STRING,
  brandingImage: Sequelize.STRING,
  brandingLink: Sequelize.STRING,
  brandingName: Sequelize.STRING,
  dateCreated: Sequelize.DATE,
  dateModified: Sequelize.DATE,
  deleted: Sequelize.BOOLEAN,
  gameLogo: Sequelize.JSON,
  groupArticles: Sequelize.BOOLEAN,
  groupResults: Sequelize.BOOLEAN,
  isOptInEnabled: Sequelize.BOOLEAN,
  label: Sequelize.STRING,
  labelLowerCase: Sequelize.STRING,
  leaderboardEnabled: Sequelize.BOOLEAN,
  optInText: Sequelize.STRING,
  permitRetake: Sequelize.BOOLEAN,
  privatePoll: Sequelize.BOOLEAN,
  pollsWithCustomStyling: Sequelize.JSON,
  scoring: Sequelize.STRING,
  showCongrats: Sequelize.BOOLEAN,
  timingContext: Sequelize.STRING,
  userId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'auth_user',
      key: 'userId',
    },
  },
  whitelistId: {
    type: Sequelize.STRING,
    references: {
      model: 'whitelist',
      key: 'id',
    },
  },
});

PollGroup.belongsTo(User, { foreignKey: 'userId' });
PollGroup.belongsTo(Whitelist, { foreignKey: 'whitelistId' });
PollGroup.hasMany(Poll, { foreignKey: 'pollGroupId' });

export default PollGroup;
