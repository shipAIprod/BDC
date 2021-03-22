'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      UPDATE
        features
      SET
        features.displayName = 'Text to vote (SMS) in USA & Canada'
      WHERE
        features.displayName = 'Text to vote (SMS)';
    `);
  },

  down: (queryInterface, Sequelize) => {
  }
};

