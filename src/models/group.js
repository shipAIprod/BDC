import Sequelize from 'sequelize';

import Asset from './asset';
import GroupAsset from './group_asset';
import database from '../lib/database';

const Group = database.define('group', {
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

Group.prototype.isAdmin = function() {
  return this.name === 'Admin';
};

export default Group;
