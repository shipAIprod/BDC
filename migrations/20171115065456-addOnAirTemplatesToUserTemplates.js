'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.sequelize.query(`
        DELETE FROM user_templates WHERE
        templateId IN (SELECT templateId FROM templates
        WHERE type = 'on-air')
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates
        (userId, templateId)
        SELECT userId, templateId from user_groups AS A
        JOIN groups as C ON A.groupId = C.groupId
        JOIN templates AS B
        WHERE C.name in ('ExciteM', 'Fuse') AND
        B.type = 'on-air'
      `),
      queryInterface.sequelize.query(`
        UPDATE templates SET name = 'Question with CTA' WHERE templateId = 7
      `)
    ];
  },

  down: function (queryInterface, Sequelize) {}
};
