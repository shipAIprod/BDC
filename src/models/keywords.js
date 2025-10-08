import Sequelize from 'sequelize';
import database from '../lib/database.js';

const Keywords = database.define(
  'keywords',
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    keyword: Sequelize.STRING,
    pollId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'poll',
        key: 'id',
      },
    },
    optionId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'poll_option',
        key: 'id',
      },
    },
    optionText: Sequelize.STRING,
    userId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'auth_user',
        key: 'userId',
      },
    },
  },
  {
    freezeTableName: true,
  }
);

export default Keywords;
