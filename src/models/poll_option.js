import Sequelize from 'sequelize';
import database from '../lib/database.js';

const PollOption = database.define(
  'poll_option',
  {
    questionId: Sequelize.INTEGER,
    optionText: Sequelize.STRING,
    TWHashtag: Sequelize.STRING,
    optionImage: Sequelize.STRING,
    optionImageId: Sequelize.INTEGER,
    nextLink: Sequelize.STRING,
    nextLinkType: Sequelize.STRING,
    userOptionId: Sequelize.INTEGER,
    order: Sequelize.INTEGER,
    correctRank: Sequelize.INTEGER,
    isDeleted: Sequelize.BOOLEAN,
  },
  {
    timestamps: false,
  }
);

export default PollOption;
