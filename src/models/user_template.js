import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Template from './template';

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

UserTemplate.hasMany(Template, {
  targetKey: 'templateId',
  foreignKey: 'templateId'
});

export default UserTemplate;
