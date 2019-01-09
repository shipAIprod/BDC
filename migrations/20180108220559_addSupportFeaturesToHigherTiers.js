'use strict';
const records = [
  { tierId: 4, featureId: 13, isEnabled: true},
  { tierId: 5, featureId: 13, isEnabled: true},
  { tierId: 5, featureId: 14, isEnabled: true},
  { tierId: 6, featureId: 13, isEnabled: true},
  { tierId: 6, featureId: 14, isEnabled: true},
  { tierId: 7, featureId: 13, isEnabled: true},
  { tierId: 7, featureId: 14, isEnabled: true},
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) =>
      queryInterface.sequelize.query(`
        UPDATE plan_features
        SET isEnabled = :isEnabled
        WHERE featureId = :featureId AND
        tierId = :tierId
      `, {
        replacements: r
      })
    );
    return Promise.all(promises);
  },
  down: function (queryInterface, Sequelize) {}
};
