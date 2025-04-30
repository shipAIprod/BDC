import Sequelize from 'sequelize';
import database from '../lib/database.js';

const UserGroup = database.define('user_group', {
  groupId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  userId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  }
}, {
  timestamps: false
});

export default UserGroup;
