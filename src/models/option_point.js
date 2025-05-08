import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';
import PollOption from './poll_option.js';

const OptionPoint = database.define('option_point', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  optionId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll_option',
      key: 'id',
    },
  },
  points: Sequelize.INTEGER,
  pollId: {
    type: Sequelize.INTEGER,
    references: {
      model: 'poll',
      key: 'id',
    },
  },
});

OptionPoint.belongsTo(Poll, { foreignKey: 'pollId' });
OptionPoint.belongsTo(PollOption, { foreignKey: 'optionId' });

export default OptionPoint;
