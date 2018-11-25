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

Asset.belongsToMany(User, {
  through: UserAsset,
  foreignKey: 'assetId',
  otherKey: 'userId',
});

export default UserAsset;
