'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const records = [
      { responses: 10000, numUsers: 1 },
      { responses: 15000, numUsers: 3 },
      { responses: 20000, numUsers: 5 },
      { responses: 25000, numUsers: 10 },
      { responses: 30000, numUsers: 20 }
    ];

    return Promise.all(
      records.map(replacements => queryInterface.sequelize.query(`
        UPDATE appsumo_plans 
        SET responses = :responses 
        WHERE numUsers = :numUsers
      `, { replacements }))
    );
  },

  down: (queryInterface, Sequelize) => {

  }
};
