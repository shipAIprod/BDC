'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const templates = await queryInterface.select('', 'templates', {
      where: {
        title: 'nextgen'
      }
    });
    // const users = await queryInterface.select('', 'auth_user', {});
    return Promise.all(
      templates.map(async (template) => {
        const users = await queryInterface.sequelize.query(`
          SELECT * FROM auth_user AS au
          WHERE au.userId NOT IN (
            SELECT DISTINCT ut.userId FROM user_templates AS ut
            WHERE ut.templateId = ${template.templateId})`, {
            type: Sequelize.QueryTypes.SELECT
          }
        );

        return Promise.all(
          users.map((user) =>
            queryInterface.bulkInsert('user_templates', [{
              templateId: template.templateId,
              userId: user.userId
            }])
          )
        );

      }

      )
    );
  },

  down: (queryInterface, Sequelize) => {
  }
};

