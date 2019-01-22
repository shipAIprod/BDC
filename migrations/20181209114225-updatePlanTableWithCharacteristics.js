'use strict';
const records = [
  { id: 1, tierId: 1, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 2, tierId: 2, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 3, tierId: 3, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 4, tierId: 4, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 5, tierId: 5, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 6, tierId: 6, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 7, tierId: 7, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 8, tierId: 8, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 9, tierId: 9, locationId: 1, userStatusId: 1, lengthId: 1},
  { id: 12, tierId: 10, locationId: 1, userStatusId: 1, lengthId: 1},
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      UPDATE plans
      SET tierId = :tierId, locationId = :locationId, userStatusId = :userStatusId, lengthId = :lengthId, recurringPrice = price
      WHERE id = :id
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },
  down: function (queryInterface, Sequelize) {}
};
