'use strict';

const records = [
     { id: 8, name: 'View Only' }
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      UPDATE plans
      SET name = :name
      WHERE id = :id
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },
  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
