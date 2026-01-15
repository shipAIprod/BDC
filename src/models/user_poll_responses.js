import Sequelize from 'sequelize';
import database from '../lib/database.js';

const UserPollResponses = database.define(
  'user_poll_responses',
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    pollId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'polls',
        key: 'id',
      },
    },
    userId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'auth_user',
        key: 'userId',
      },
    },
    type: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    // Aggregated analytics by source (same as analytics_option_source)
    CMS: Sequelize.JSON,
    FB: Sequelize.JSON,
    Overall: Sequelize.JSON,
    SMS: Sequelize.JSON,
    TW: Sequelize.JSON,
    WEB: Sequelize.JSON,
    totalCount: {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    // Day bucket for this aggregated row
    date: {
      type: Sequelize.DATEONLY,
      allowNull: false,
    },
  },
  {
    freezeTableName: true,
    indexes: [
      {
        unique: true,
        fields: ['pollId', 'date', 'type'],
      },
      {
        fields: ['userId', 'date', 'type'],
      },
    ],
  }
);

export default UserPollResponses;


