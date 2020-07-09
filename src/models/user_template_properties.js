import Sequelize from 'sequelize';
import database from '../lib/database.js';
import UserTemplate from './user_template';

const UserTemplateProperties = database.define('user_template_properties', {
  userTemplateId: {
    type: Sequelize.INTEGER,
    primaryKey: true
  },
  key: {
    type: Sequelize.STRING,
    primaryKey: true
  },
  value: Sequelize.STRING
}, {
  timestamps: false
});

UserTemplate.hasMany(UserTemplateProperties, {
  foreignKey: 'userTemplateId'
});

export default UserTemplateProperties;
