import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Asset from './asset';
import GroupAsset from "./group_asset";

let Group = database.define('group', {
  groupId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: Sequelize.STRING
}, {
  timestamps: false
});

Asset.belongsToMany(Group, {
  through: GroupAsset,
  foreignKey: 'assetId',
  otherKey: 'groupId'
});

export default Group;
