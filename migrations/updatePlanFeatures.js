'use strict';

const records = [
     { planId: 4, featureId: 4, isEnabled: 1},
     { planId: 6, featureId: 4, isEnabled: 0},
     { planId: 6, featureId: 5, isEnabled: 0}
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      UPDATE plan_features
      SET isEnabled = :isEnabled
      WHERE planId = :planId AND featureId = :featureId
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
