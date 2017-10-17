'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.renameColumn('poll_settings', 'WEBNextPollButtonTitle', 'WEBNextLinkButtonTitle');
  },

  down: function (queryInterface, Sequelize) {}
};
