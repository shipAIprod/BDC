import Sequelize from 'sequelize';
import database from '../lib/database.js';

const DailyVoteSummarySend = database.define(
  'daily_vote_summary_send',
  {
    userId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    windowEnd: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  },
  {
    freezeTableName: true,
    paranoid: false,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'windowEnd'],
        name: 'daily_vote_summary_send_user_window',
      },
    ],
  }
);

export default DailyVoteSummarySend;
