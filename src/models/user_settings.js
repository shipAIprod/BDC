import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';

let UserSettings = database.define('user_settings', {
  userId: {
    type: Sequelize.INTEGER,
    unique: true,
    allowNull: false,
  },
  stripeCustomerId: {
    type: Sequelize.STRING,
  },
  stripeSubscriptionId: {
    type: Sequelize.STRING
  },
  phoneSID: {
    type: Sequelize.STRING,
  },
  activatingDate: {
    type: Sequelize.DATE,
    defaultValue: Sequelize.NOW
  },
  timeZone: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: 'UTC',
  },
  customPresentationTemplate: {
    type: Sequelize.STRING,
    allowNull: true,
  },
  pollsPageLength: {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 10,
  },
  textReplyEnabled: {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  ctaString: {
    type: Sequelize.STRING,
    allowNull: true
  },
  deactivatingDate: {
    type: Sequelize.DATE,
    allowNull: true
  },
  messagingSid: {
    type: Sequelize.STRING,
    allowNull: true
  },
  captchaEnabled: {
    type: Sequelize.BOOLEAN,
    default: false
  },
  last_login_date: {
    type: Sequelize.DATE,
    allowNull: true
  },
  cancellationDate: {
    type: Sequelize.DATE,
    allowNull: true
  }
});

User.hasOne(UserSettings, {foreignKey: 'userId'});

export default UserSettings;
