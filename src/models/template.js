import Sequelize from 'sequelize';
import database from '../lib/database.js';
import PollSettings from './poll_settings';

let Template = database.define('template', {
  templateId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
  },
  title: Sequelize.STRING,
  name: Sequelize.STRING,
  type: Sequelize.STRING,
  assetId: Sequelize.INTEGER,
  hidden: {
    type: Sequelize.BOOLEAN,
    default: false
  },
}, {
  timestamps: false
});

export default Template;
