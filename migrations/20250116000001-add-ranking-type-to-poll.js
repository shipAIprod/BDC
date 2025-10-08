'use strict';

module.exports = {
  up: async function (queryInterface, Sequelize) {
    // Extend the enum for polls.type to include 'ranking'
    await queryInterface.changeColumn('polls', 'type', {
      type: Sequelize.ENUM('poll', 'qa', 'wordCloud', 'ranking'),
      allowNull: true,
      defaultValue: 'poll'
    });
  },

  down: async function (queryInterface, Sequelize) {
    // Coerce any 'ranking' rows back to 'poll' before shrinking the enum
    await queryInterface.sequelize.query("UPDATE polls SET type = 'poll' WHERE type = 'ranking'");
    await queryInterface.changeColumn('polls', 'type', {
      type: Sequelize.ENUM('poll', 'qa', 'wordCloud'),
      allowNull: true,
      defaultValue: 'poll'
    });
  }
};


