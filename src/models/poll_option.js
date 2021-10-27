import Sequelize from 'sequelize';
import database from '../lib/database.js';
import PollQuestion from './poll_question';

let PollOption = database.define('poll_option', {
  questionId: Sequelize.INTEGER,
  optionText: Sequelize.STRING,
  TWHashtag: Sequelize.STRING,
  optionImage: Sequelize.STRING,
  optionImageId: Sequelize.INTEGER,
  nextLink: Sequelize.STRING,
  nextLinkType: Sequelize.STRING,
  userOptionId: Sequelize.INTEGER,
  order: Sequelize.INTEGER,
  isDeleted: Sequelize.BOOLEAN,
}, {
  timestamps: false
});

PollQuestion.hasMany(PollOption, {foreignKey: 'questionId'});

export default PollOption;
