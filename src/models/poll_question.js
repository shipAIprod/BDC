import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll';

let PollQuestion = database.define('poll_question', {
  pollId: Sequelize.INTEGER,
  question: Sequelize.STRING,
  description: Sequelize.STRING,
  order: Sequelize.INTEGER,
  isDeleted: Sequelize.BOOLEAN,
}, {
  timestamps: false
});

Poll.hasMany(PollQuestion);

PollQuestion.belongsTo(Poll, {
  foreignKey: 'pollId',
  targetKey: 'id'
});
export default PollQuestion;
