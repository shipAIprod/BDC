'use strict';

const records = [
  { planId: 5, count: 10 },
  { planId: 7, count: 15 },
  { planId: 12, count: 20 }
  ];

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.addColumn(
        'plans',
        'phoneNumberCount',
        {
          type: Sequelize.INTEGER,
          allowNull: true
        }
      )
    ]).then(() => {
      const promises = records.map((r) => queryInterface.sequelize.query(`
        UPDATE plans 
        SET phoneNumberCount=:count
        WHERE id=:planId;
      `, {
        replacements: r
      }));
      return Promise.all(promises);
    })
  },
  down: (queryInterface, Sequelize) => {}
};
