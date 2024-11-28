'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('poll_settings', 'authenticationEmail', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('poll_settings', 'authenticationPasswordFree', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('poll_settings', 'authenticationFacebook', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('poll_settings', 'authenticationGoogle', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('poll_settings', 'authenticationMicrosoft', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('poll_settings', 'authenticationEmail');
    await queryInterface.removeColumn('poll_settings', 'authenticationPasswordFree');
    await queryInterface.removeColumn('poll_settings', 'authenticationFacebook');
    await queryInterface.removeColumn('poll_settings', 'authenticationGoogle');
    await queryInterface.removeColumn('poll_settings', 'authenticationMicrosoft');
  }
};


