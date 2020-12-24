'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'Premium'
      }
    });
    const features = await queryInterface.select('', 'features', {
      where: {
        hidden: 0
      }
    });
    for (let i = 0; i < features.length; i++) {
      let feature = features[i];
      queryInterface.bulkInsert('plan_features', [{
        tierId: tier[0].id,
        featureId: feature.id,
        isEnabled: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }
  },

  down: (queryInterface, Sequelize) => {
  }
};
