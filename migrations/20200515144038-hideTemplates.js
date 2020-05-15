'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    const records = [
      { templateId: 69, hidden: true },
      { templateId: 70, hidden: true },
      { templateId: 71, hidden: true },
      { templateId: 72, hidden: true },
    ];
    return Promise.all(
      records.map(replacements => queryInterface.sequelize.query(`
        UPDATE templates
        SET hidden = :hidden
        WHERE templateId = :templateId
      `, { replacements }))
    );
  },
  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
