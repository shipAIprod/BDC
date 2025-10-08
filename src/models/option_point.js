import Sequelize from 'sequelize';
import database from '../lib/database.js';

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

export default OptionPoint;
