'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.sequelize.query(`
      update templates
      set name = '2. Question with CTA'
      WHERE templateId = 7
    `),
      queryInterface.sequelize.query(`
      update user_templates set templateId=7 
      where templateId=8 and userId in 
      (select userId from user_groups where groupId=3);
    `),
    ]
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
