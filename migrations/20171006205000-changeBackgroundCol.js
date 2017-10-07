'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.renameColumn('poll_settings', 'WEBBackgroundName', 'WEBBackgroundURI');
  },

  down: function (queryInterface, Sequelize) {}
};
