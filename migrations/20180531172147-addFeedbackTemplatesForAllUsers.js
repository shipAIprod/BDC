'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    const queries = [];
    for(let i = 33; i < 35; ++i) {
      queries.push(
        queryInterface.sequelize.query(`
          INSERT INTO user_templates
          (userId, templateId)
          SELECT userId, ${i} FROM auth_user
        `)
      );
    }
    return Promise.all(queries);
  },
  down: function (queryInterface, Sequelize) {}
};
