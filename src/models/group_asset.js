import Sequelize from 'sequelize';
import database from '../lib/database.js';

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

export default GroupAsset;
