import Sequelize from 'sequelize';
import database from '../lib/database.js'

let UserFeatureProperties = database.define('user_feature_properties', {
  userFeatureId: {
    type: Sequelize.INTEGER,
    primaryKey: true,
    autoIncrement: false,
    references: {
      model: 'user_features',
      key: 'id'
    }
  },
  key: {
    type: Sequelize.STRING
  },
  value: {
    type: Sequelize.STRING
  }
}, {
  timestamps: false,
});

export default UserFeatureProperties;
