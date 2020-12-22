'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    const records = [
      { participants: 1000, numUsers: 1 },
      { participants: 1500, numUsers: 3 },
      { participants: 2000, numUsers: 5 },
      { participants: 2500, numUsers: 10 },
      { participants: 3000, numUsers: 20 }
    ];

    return Promise.all(
      records.map(replacements => queryInterface.sequelize.query(`
        UPDATE appsumo_plans 
        SET participants = :participants 
        WHERE numUsers = :numUsers
      `, { replacements }))
    );
  },

  down: (queryInterface, Sequelize) => {
  }
};
