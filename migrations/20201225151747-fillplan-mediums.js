'use strict';

module.exports = {
  up: (queryInterface) => {
    const records = [
      { web: true, sms: false, twitter: false },
      { web: true, sms: true, twitter: true }
    ];

    return Promise.all(
      records.map(replacements => queryInterface.sequelize.query(`
        INSERT INTO plan_medium
        (web, sms, twitter) VALUES (:web, :sms, :twitter)
      `, { replacements }))
    );
  },

  down: (queryInterface, Sequelize) => {

  }
};
