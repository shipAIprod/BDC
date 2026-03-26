'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('poll_groups', 'engagementTemplateId', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('polls', 'engagementTemplateId', {
      type: Sequelize.STRING,
      allowNull: true
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('polls', 'engagementTemplateId');
    await queryInterface.removeColumn('poll_groups', 'engagementTemplateId');
  }
};
