import Sequelize from 'sequelize';
import database from '../lib/database.js'

let UserWidget = database.define('user_widget', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  widgetId: Sequelize.INTEGER,
  userId: Sequelize.INTEGER,
}, {
  timestamps: false
});

export default UserWidget;
