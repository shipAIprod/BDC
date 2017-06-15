import Sequelize from 'sequelize';
import database from '../lib/database.js'

let Widget = database.define('widget', {
  widgetId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: Sequelize.STRING,
  width: Sequelize.STRING,
  headerId: Sequelize.INTEGER,
  footerId: Sequelize.INTEGER,
  backgroundId: Sequelize.INTEGER,
  isResponsive: Sequelize.BOOLEAN,
}, {
  timestamps: false
});

export default Widget;
