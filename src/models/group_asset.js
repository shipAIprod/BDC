import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Group from './group';

const GroupAsset = database.define('group_asset', {
  groupId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  },
  assetId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false
  }
}, {
  timestamps: false
});

GroupAsset.belongsTo(Group, {
  foreignKey: 'groupId',
  targetKey: 'groupId'
});

export default GroupAsset;
