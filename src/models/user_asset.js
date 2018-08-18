import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';
import Asset from './asset';

const UserAsset = database.define('user_asset', {
  userId: {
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

UserAsset.belongsTo(User, {
  foreignKey: 'userId',
  targetKey: 'id',
});
Asset.hasOne(UserAsset, {
  foreignKey: 'assetId',
});

export default UserAsset;
