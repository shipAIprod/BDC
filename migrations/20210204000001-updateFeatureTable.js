'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      UPDATE
        features
      SET
        features.displayName = 'Text to vote (SMS) in USA, Canada & the UK'
      WHERE
        features.displayName = 'Text to vote (SMS) in USA & Canada';
    `);
  },

  down: (queryInterface, Sequelize) => {
  }
};

