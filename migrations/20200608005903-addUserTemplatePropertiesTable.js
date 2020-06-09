'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    queryInterface.createTable('user_template_properties', {
      userTemplateId: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        references: {
          model: 'user_templates',
          key: 'id'
        }
      },
      key: {
        type: Sequelize.STRING,
        primaryKey: true,
        allowNull: false
      },
      value: {
        type: Sequelize.STRING,
        allowNull: true
      }
    });
  },

  down: (queryInterface, Sequelize) =>
    queryInterface.dropTable('user_template_properties')
};
