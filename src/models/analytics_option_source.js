import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';

const AnalyticsOptionSource = database.define(
  'analytics_option_source',
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    pollId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'poll',
        key: 'id',
      },
    },
    CMS: Sequelize.JSON,
    FB: Sequelize.JSON,
    Overall: Sequelize.JSON,
    SMS: Sequelize.JSON,
    TW: Sequelize.JSON,
    WEB: Sequelize.JSON,
  },
  {
    freezeTableName: true,
  }
);

AnalyticsOptionSource.belongsTo(Poll, { foreignKey: 'pollId' });

export default AnalyticsOptionSource;
