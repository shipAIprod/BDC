'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.createTable('user_feature_properties', {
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
      indexes: [
        {
          unique: true,
          fields: ['userFeatureId', 'key']
        }
      ]
    }),
  down: (queryInterface, Sequelize) => {
  }
};
