import Sequelize from 'sequelize';
import database from '../lib/database.js';

const UserFeature = database.define('user_feature', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  userId: {
    type: Sequelize.INTEGER,
    autoIncrement: false,
    references: {
      model: 'auth_user',
      key: 'userId'
    }
  },
  featureId: {
    type: Sequelize.INTEGER,
    autoIncrement: false,
    references: {
      model: 'feature',
      key: 'featureId'
    }
  }
}, {
  timestamps: false
});

export default UserFeature;
