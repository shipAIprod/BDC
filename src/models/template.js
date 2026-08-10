import Sequelize from 'sequelize';
import database from '../lib/database.js';
import PollSettings from './poll_settings';
import Asset from './asset.js';

let Template = database.define('template', {
  templateId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
  },
  title: Sequelize.STRING,
  name: Sequelize.STRING,
  type: {
    type: Sequelize.STRING,
    default: 'play',
    allowNull: false
  },
  class: {
    type: Sequelize.STRING,
    default: 'list',
    allowNull: false
  },
  assetId: Sequelize.INTEGER,
  hidden: {
    type: Sequelize.BOOLEAN,
    default: false
  },
  isBranded: {
    type: Sequelize.BOOLEAN,
    default: false,
    allowNull: false
  },
  active: {
    type: Sequelize.BOOLEAN,
    default: true,
    allowNull: false
  }
}, {
  timestamps: false
});

Template.belongsTo(Asset, {
  foreignKey: 'assetId'
});

export default Template;
