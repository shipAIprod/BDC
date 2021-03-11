'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const [engagePlanTier] = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'Engage'
      }
    });

    const [dataExportFeature] = await queryInterface.select('', 'features', {
      where: {
        name: 'exports'
      }
    });

    await queryInterface.sequelize.query(`
      UPDATE
        plan_features
      SET
        isEnabled = 0
      WHERE
        tierId = ${engagePlanTier.id}
        AND featureId = ${dataExportFeature.id};
    `);

    const [unlimitedSurveysFeature] = await queryInterface.select('', 'features', {
      where: {
        name: 'unlimitedSurveys'
      }
    });

    await queryInterface.sequelize.query(`
      UPDATE
        plan_features
      SET
        isEnabled = 1
      WHERE
        tierId = ${engagePlanTier.id}
        AND featureId = ${unlimitedSurveysFeature.id};
    `);

    const [analyticsFeature] = await queryInterface.select('', 'features', {
      where: {
        name: 'analytics'
      }
    });

    await queryInterface.sequelize.query(`
      UPDATE
        plan_features
      SET
        isEnabled = 1
      WHERE
        tierId = ${engagePlanTier.id}
        AND featureId = ${analyticsFeature.id};
    `);
  },
  down: (queryInterface, Sequelize) => {
  }
};
