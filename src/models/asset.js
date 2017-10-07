import Sequelize from 'sequelize';
import database from '../lib/database.js';
import GroupAsset from './group_asset.js';

let Asset = database.define('asset', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  uri: Sequelize.STRING,
  type: Sequelize.STRING,
  label: Sequelize.STRING,
  hidden: {
    type: Sequelize.BOOLEAN,
    default: false
  }
}, {
  timestamps: false
});

Asset.belongsTo(GroupAsset, {
  foreignKey: 'id',
  targetKey: 'assetId'
});

export default Asset;
