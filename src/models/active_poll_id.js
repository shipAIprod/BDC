import Sequelize from 'sequelize';
import database from '../lib/database.js';

const ActivePollId = database.define(
  'active_poll_id',
  {
    pollId: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      references: {
        model: 'poll',
        key: 'id',
      },
    },
    userId: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      references: {
        model: 'auth_user',
        key: 'userId',
      },
    },
    FB: Sequelize.BOOLEAN,
    SMS: Sequelize.BOOLEAN,
    TW: Sequelize.BOOLEAN,
    WEB: Sequelize.BOOLEAN,
  },
  {
    tableName: 'active_poll_ids',
    freezeTableName: true,
  }
);

export default ActivePollId;
