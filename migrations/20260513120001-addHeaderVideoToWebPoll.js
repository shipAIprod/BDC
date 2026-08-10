'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('web_poll', 'headerVideoURL', {
      type: Sequelize.TEXT,
      allowNull: true,
      defaultValue: null
    });
    await queryInterface.addColumn('web_poll', 'headerMediaType', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'image'
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('web_poll', 'headerVideoURL');
    await queryInterface.removeColumn('web_poll', 'headerMediaType');
  }
};
