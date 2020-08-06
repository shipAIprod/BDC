'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      ALTER TABLE user_template_properties DROP FOREIGN KEY user_template_properties_ibfk_1;
      `);
    return queryInterface.sequelize.query(`
      ALTER TABLE user_template_properties 
      ADD CONSTRAINT user_template_properties_ibfk_1 
      FOREIGN KEY (userTemplateId) 
      REFERENCES user_templates (id) 
      ON DELETE CASCADE ON UPDATE CASCADE;
    `);
  },

  down: (queryInterface, Sequelize) => {
  }
};
