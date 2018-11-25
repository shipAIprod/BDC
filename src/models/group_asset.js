import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Group from './group';
import Asset from './asset';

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

Asset.belongsToMany(Group, {
  through: GroupAsset,
  foreignKey: 'assetId',
  otherKey: 'groupId'
});

export default GroupAsset;
