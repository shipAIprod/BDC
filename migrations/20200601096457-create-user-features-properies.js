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
        type: Sequelize.STRING,
        primaryKey: true
      },
      value: {
        type: Sequelize.STRING
      }
    }),
  down: (queryInterface, Sequelize) => {
  }
};
