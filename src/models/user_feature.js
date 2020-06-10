import Sequelize from 'sequelize';
import database from '../lib/database.js';
import User from './user';
import Feature from './feature';
import UserFeatureProperties from './user_features_properties';

let UserFeature = database.define('user_feature', {
  id: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  userId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false,
    references: {
      model: 'auth_user',
      key: 'userId'
    }
  },
  featureId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false,
    references: {
      model: 'feature',
      key: 'featureId'
    }
  }
}, {
  timestamps: false
});

User.belongsToMany(Feature, {
  through: UserFeature,
  foreignKey: 'userId',
  otherKey: 'featureId'
});

Feature.hasMany(UserFeature, { foreignKey: 'featureId' });
UserFeature.hasMany(UserFeatureProperties, { foreignKey: 'userFeatureId' });


export default UserFeature;
