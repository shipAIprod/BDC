import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll';
import User from './user';

const PresentationPageLink = database.define('poll_presentation_link', {
  userId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  pollId: Sequelize.INTEGER,
  link: Sequelize.STRING,
  restrictToCurrentPoll: {
    type: Sequelize.BOOLEAN,
    defaultValue: true,
  },
  canStartStopPolls: {
    type: Sequelize.BOOLEAN,
    defaultValue: false,
  },
  expirationDays: {
    type: Sequelize.INTEGER,
    defaultValue: 0,
  },
}, {
  timestamps: true,
});

PresentationPageLink.belongsTo(Poll, {foreignKey: 'pollId'});

export default PresentationPageLink;
