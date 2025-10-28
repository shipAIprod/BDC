'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('poll_voters', 'rankingData', {
      type: Sequelize.JSON,
      allowNull: true,
      comment: 'JSON field to store ranking poll vote data with optionId and order'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('poll_voters', 'rankingData');
  }
};
