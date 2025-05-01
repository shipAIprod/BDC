import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';
import PollOption from './poll_option.js';
import User from './user.js';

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

Keywords.belongsTo(Poll, { foreignKey: 'pollId' });
Keywords.belongsTo(PollOption, { foreignKey: 'optionId' });
Keywords.belongsTo(User, { foreignKey: 'userId' });

export default Keywords;
