'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.bulkInsert('limits', [{
      name: 'participants',
      displayName: 'Participants'
    }]),
  down: (queryInterface, Sequelize) => {
  }
};
