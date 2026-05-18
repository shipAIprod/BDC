'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableDesc = await queryInterface.describeTable('web_poll');

    if (!tableDesc.headerVideoURL) {
      await queryInterface.addColumn('web_poll', 'headerVideoURL', {
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null
      });
    }

    if (!tableDesc.headerMediaType) {
      await queryInterface.addColumn('web_poll', 'headerMediaType', {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: 'image'
      });
    }
  },

  down: async () => {}
};
