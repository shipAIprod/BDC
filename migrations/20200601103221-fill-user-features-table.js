'use strict';

const { QueryTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const promises = [];
    const users = await queryInterface.sequelize.query(`
      SELECT userId FROM auth_user
    `, { type: QueryTypes.SELECT });

    const features = await queryInterface.sequelize.query(`
      SELECT id, name FROM features
      WHERE name IN ('audienceQa', 'feedbackUpvotingEnabled', 'feedbackModerationEnabled', 'anonymityEnabled', 'profanityFilterEnabled')
    `, { type: QueryTypes.SELECT });

    users.forEach((user) => {
      features.forEach(async (feature) => {
        let enabled = feature.name === 'audienceQa' || feature.name === 'feedbackUpvotingEnabled';
        const data = await queryInterface.sequelize.query(`
          INSERT INTO user_features (userId, featureId) VALUES (${ user.userId }, ${ feature.id })
        `, { type: QueryTypes.INSERT });
        promises.push(queryInterface.sequelize.query(`
          INSERT INTO user_feature_properties (
            user_feature_properties.userFeatureId, 
            user_feature_properties.key,
            user_feature_properties.value
          ) 
          VALUES (${ data[0] }, 'enabled', '${ enabled }')
        `, { type: QueryTypes.INSERT }));
      });
    });

    return promises;
  },

  down: (queryInterface, Sequelize) => {
  }
};
