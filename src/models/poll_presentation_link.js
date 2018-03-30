import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll';

const PresentationPageLink = database.define('poll_presentation_link', {
  pollId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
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
