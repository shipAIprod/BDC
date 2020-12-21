'use strict';

const records = [{
  name: 'Free',
  participants: 150,
  responses: 750
}, {
  name: 'Basic',
  participants: 300,
  responses: 3000
}, {
  name: 'Pro',
  participants: 1000,
  responses: 10000
}, {
  name: 'Conference',
  participants: 5000,
  responses: 50000
}];

module.exports = {
  up: async (queryInterface, Sequelize) => {
    for (const key in records) {
      const record = records[key];
      const [{ id: planId, tierId }] = await queryInterface.select('', 'plans', { where: { name: record.name } });
      await queryInterface.sequelize.query(`
        UPDATE
          plan_limits
        SET
          value = ${record.participants}
        WHERE 
          planId = ${planId}
          AND limitId = 1
      `);
      const featureName = `${record.name.toLowerCase()}Responses`;
      await queryInterface.bulkInsert('features', [{
        name: featureName,
        displayName: `${record.responses} Responses`
      }]);
      const [{ id: featureId }] = await queryInterface.select('', 'features', { where: { name: featureName } });
      await queryInterface.bulkInsert('plan_features', [{
        featureId,
        tierId,
        isEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }
  },
  down: (queryInterface, Sequelize) => {
  }
};
