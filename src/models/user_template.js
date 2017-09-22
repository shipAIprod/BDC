import Sequelize from 'sequelize';
import database from '../lib/database.js';

let UserTemplate = database.define('user_template', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: Sequelize.INTEGER,
  templateId: Sequelize.INTEGER,
}, {
  timestamps: false
});

export default UserTemplate;
