import Sequelize from 'sequelize';
import database from '../lib/database.js';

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

export default UserAsset;
