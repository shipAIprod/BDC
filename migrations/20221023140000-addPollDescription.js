'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_questions',
      'description',
      Sequelize.STRING
    ),
  down: (queryInterface, Sequelize) => {}
};
