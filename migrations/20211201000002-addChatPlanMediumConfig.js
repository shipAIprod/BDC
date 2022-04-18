'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // await queryInterface.sequelize.query(`
    //   ALTER TABLE plan_medium_configs
    //   ADD COLUMN chat TINYINT(1) NULL DEFAULT 0 AFTER twitter;`);

    await queryInterface.bulkInsert('plan_medium_configs', [{
      web: 0,
      sms: 0,
      twitter: 0,
      chat: 1
    }], {});
  },
  down: (queryInterface, Sequelize) => {
  }
};
