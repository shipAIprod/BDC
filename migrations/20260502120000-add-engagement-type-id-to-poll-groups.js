'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('poll_groups', 'engagementTypeId', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.sequelize.query(`
      UPDATE poll_groups
      SET engagementTypeId = 4
      WHERE engagementTemplateId IS NOT NULL
        AND LOCATE('_trivia_', LOWER(engagementTemplateId)) > 0
    `);
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('poll_groups', 'engagementTypeId');
  },
};
