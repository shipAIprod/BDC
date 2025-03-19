'use strict';

module.exports = {
  up: async function(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('plans',
      { deprecated: true },
      {
        SKU: {
          [Sequelize.Op.or]: [
            { [Sequelize.Op.like]: '%2206%' },
            { [Sequelize.Op.like]: '%ConferencePlus.us.s%' },
          ]
        }
      }
    );
  },

  down: async function(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('plans',
      { deprecated: false },
      {
        SKU: {
          [Sequelize.Op.or]: [
            { [Sequelize.Op.like]: '%2206%' },
            { [Sequelize.Op.like]: '%ConferencePlus.us.s%' },
          ]
        }
      }
    );
  }
};