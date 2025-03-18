'use strict';

module.exports = {
  up: async function(queryInterface, Sequelize) {
    // Add displayName column to plan_tier
    await queryInterface.addColumn('plan_tiers', 'displayName', {
      type: Sequelize.STRING,
      allowNull: true
    });

    // Update plan_tier displayNames
    await queryInterface.bulkUpdate('plan_tiers',
      { displayName: 'Free Trial' },
      { name: 'Engage' }
    );

    await queryInterface.bulkUpdate('plan_tiers',
      { displayName: 'Plus Plan' },
      { name: 'Engage Plus' }
    );

    await queryInterface.bulkUpdate('plan_tiers',
      { displayName: 'Pro Plan' },
      { name: 'Engage Pro' }
    );

    await queryInterface.bulkUpdate('plan_tiers',
      { displayName: 'Platinum Plan' },
      { name: 'Engage Platinum' }
    );

    // Update plan prices and needToContact
    await queryInterface.bulkUpdate('plans',
      { recurringPrice: 240 },
      { SKU: { [Sequelize.Op.like]: '%ENGAGE-PLUS-Y%' } }
    );

    await queryInterface.bulkUpdate('plans',
      {
        recurringPrice: 900,
        needToContact: false
      },
      { SKU: { [Sequelize.Op.like]: '%ENGAGE-PRO-Y%' } }
    );

    //
    // Mark existing plans as deprecated
    await queryInterface.addColumn('plans', 'deprecated', {
      type: Sequelize.BOOLEAN,
      defaultValue: false
    });

    await queryInterface.bulkUpdate('plans',
      { deprecated: true },
      {
        SKU: {
          [Sequelize.Op.or]: [
            { [Sequelize.Op.like]: '%ENGAGE-PLUS-Y%' },
            { [Sequelize.Op.like]: '%ENGAGE-PRO-Y%' },
            { [Sequelize.Op.like]: '%ENGAGE-PLAT-Y%' }
          ]
        }
      }
    );

    // Get Plan IDs for the old plans
    const [oldPlusPlan] = await queryInterface.select(null, 'plans', {
      where: { SKU: { [Sequelize.Op.like]: '%ENGAGE-PLUS-Y%' } }
    });
    const [oldProPlan] = await queryInterface.select(null, 'plans', {
      where: { SKU: { [Sequelize.Op.like]: '%ENGAGE-PRO-Y%' } }
    });
    const [oldPlatPlan] = await queryInterface.select(null, 'plans', {
      where: { SKU: { [Sequelize.Op.like]: '%ENGAGE-PLAT-Y%' } }
    });

    // Get tier IDs for the new plans
    const [plusTier] = await queryInterface.select(null, 'plan_tiers', {
      where: { name: 'Engage Plus' }
    });
    const [proTier] = await queryInterface.select(null, 'plan_tiers', {
      where: { name: 'Engage Pro' }
    });
    const [platTier] = await queryInterface.select(null, 'plan_tiers', {
      where: { name: 'Engage Platinum' }
    });

    // Create new plans with new externalIds
    await queryInterface.bulkInsert('plans', [
      {
        createdAt: new Date(),
        updatedAt: new Date(),
        tierId: plusTier.id,
        externalId: 'price_1R41yxHAs1smfjbvfwTBvlMv',
        featureList: null,
        extraInfo: null,
        locationId: oldPlusPlan.locationId,
        userStatusId: oldPlusPlan.userStatusId,
        lengthId: oldPlusPlan.lengthId,
        recurringPrice: 240,
        phoneNumberCount: oldPlusPlan.phoneNumberCount,
        webOnly: oldPlusPlan.webOnly,
        mediumId: oldPlusPlan.mediumId,
        needToContact: false,
        SKU: 'DJ-ENGAGE-PLUS-Y-2503',
        deprecated: false,
      },
      {
        createdAt: new Date(),
        updatedAt: new Date(),
        tierId: proTier.id,
        externalId: 'price_1R3kVwHAs1smfjbvcYAwn5ZQ',
        featureList: null,
        extraInfo: null,
        locationId: oldProPlan.locationId,
        userStatusId: oldProPlan.userStatusId,
        lengthId: oldProPlan.lengthId,
        recurringPrice: 900,
        phoneNumberCount: oldProPlan.phoneNumberCount,
        webOnly: oldProPlan.webOnly,
        mediumId: oldProPlan.mediumId,
        needToContact: false,
        SKU: 'DJ-ENGAGE-PRO-Y-2503',
        deprecated: false,
      },
      {
        createdAt: new Date(),
        updatedAt: new Date(),
        tierId: platTier.id,
        externalId: 'price_1R41zsHAs1smfjbvKWjswyOf',
        featureList: null,
        extraInfo: null,
        locationId: oldPlatPlan.locationId,
        userStatusId: oldPlatPlan.userStatusId,
        lengthId: oldPlatPlan.lengthId,
        recurringPrice: 1500,
        phoneNumberCount: oldPlatPlan.phoneNumberCount,
        webOnly: oldPlatPlan.webOnly,
        mediumId: oldPlatPlan.mediumId,
        needToContact: true,
        SKU: 'DJ-ENGAGE-PLAT-Y-2503',
        deprecated: false,
      }
    ]);

    // Get plan limits for old plans
    const oldPlanLimits = await queryInterface.select(null, 'plan_limits', {
      where: {
        planId: {
          [Sequelize.Op.in]: [oldPlusPlan.id, oldProPlan.id, oldPlatPlan.id]
        }
      }
    });

    // Get new plan IDs
    const [newPlusPlan] = await queryInterface.select(null, 'plans', {
      where: { SKU: 'DJ-ENGAGE-PLUS-Y-2503' }
    });
    const [newProPlan] = await queryInterface.select(null, 'plans', {
      where: { SKU: 'DJ-ENGAGE-PRO-Y-2503' }
    });
    const [newPlatPlan] = await queryInterface.select(null, 'plans', {
      where: { SKU: 'DJ-ENGAGE-PLAT-Y-2503' }
    });

    // Map old plan IDs to new plan IDs
    const planIdMap = {
      [oldPlusPlan.id]: newPlusPlan.id,
      [oldProPlan.id]: newProPlan.id,
      [oldPlatPlan.id]: newPlatPlan.id
    };

    // Create new plan limits
    await queryInterface.bulkInsert('plan_limits',
      oldPlanLimits.map((limit) => ({
        planId: planIdMap[limit.planId],
        limitId: limit.limitId,
        value: limit.value,
        createdAt: new Date(),
        updatedAt: new Date()
      }))
    );
  },

  down: async function(queryInterface, Sequelize) {
    // Remove the new plans
    await queryInterface.bulkDelete('plans', {
      SKU: {
        [Sequelize.Op.in]: ['DJ-ENGAGE-PLUS-Y-2503', 'DJ-ENGAGE-PRO-Y-2503', 'DJ-ENGAGE-PLAT-Y-2503']
      }
    });

    // Un-deprecate old plans
    await queryInterface.bulkUpdate('plans',
      { deprecated: false },
      {
        SKU: {
          [Sequelize.Op.or]: [
            { [Sequelize.Op.like]: '%ENGAGE-PLUS-Y%' },
            { [Sequelize.Op.like]: '%ENGAGE-PRO-Y%' },
            { [Sequelize.Op.like]: '%ENGAGE-PLAT-Y%' }
          ]
        }
      }
    );

    // Remove deprecated column
    await queryInterface.removeColumn('plans', 'deprecated');

    // Revert plan prices and needToContact
    await queryInterface.bulkUpdate('plans',
      { recurringPrice: 32 },
      { SKU: { [Sequelize.Op.like]: '%ENGAGE-PLUS-Y%' } }
    );

    await queryInterface.bulkUpdate('plans',
      {
        recurringPrice: 600,
        needToContact: true
      },
      { SKU: { [Sequelize.Op.like]: '%ENGAGE-PRO-Y%' } }
    );

    // Remove displayName column from plan_tier
    await queryInterface.removeColumn('plan_tiers', 'displayName');
  }
};