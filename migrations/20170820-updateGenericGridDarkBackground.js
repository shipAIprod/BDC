'use strict';

const records = [
     { uri: '/9f82113b31d8f431b9dc3c7f6e177fa557d782b65a39d2.57211847.jpg', label: 'Generic Grid Dark' }
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      UPDATE assets
      SET uri = :uri
      WHERE label = :label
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
