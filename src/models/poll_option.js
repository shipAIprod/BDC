import Sequelize from 'sequelize';
import database from '../lib/database.js'

let PollOption = database.define('poll_option', {
  questionId: Sequelize.INTEGER,
  optionText: Sequelize.STRING,
  userOptionId: Sequelize.INTEGER,
  order: Sequelize.INTEGER,
  isDeleted: Sequelize.BOOLEAN,
}, {
  timestamps: false
});

export default PollOption;
