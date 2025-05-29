import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';

const PollQuestion = database.define(
  'poll_question',
  {
    pollId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'poll',
        key: 'id',
      },
    },
    question: Sequelize.STRING,
    description: Sequelize.STRING,
    order: Sequelize.INTEGER,
    isDeleted: Sequelize.BOOLEAN,
  },
  {
    timestamps: false,
  }
);

PollQuestion.belongsTo(Poll, { foreignKey: 'pollId' });
Poll.hasMany(PollQuestion, { foreignKey: 'pollId' });

export default PollQuestion;
