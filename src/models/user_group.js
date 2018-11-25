import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';
import Group from './group';

let UserGroup = database.define('user_group', {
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

User.belongsToMany(Group, {
  through: UserGroup,
  foreignKey: 'userId',
  otherKey: 'groupId'
});

export default UserGroup;
