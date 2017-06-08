import Sequelize from 'sequelize';
import database from '../lib/database.js'

let PollQuestion = database.define('poll_question', {
  pollId: Sequelize.INTEGER,
  question: Sequelize.STRING,
  order: Sequelize.INTEGER,
  isDeleted: Sequelize.BOOLEAN,
}, {
  timestamps: false
});

export default PollQuestion;
