import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Template = database.define('template', {
  templateId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
  },
  title: Sequelize.STRING,
  name: Sequelize.STRING,
}, {
  timestamps: false
});

export default Template;
