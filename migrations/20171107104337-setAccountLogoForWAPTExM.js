'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.sequelize.query("UPDATE auth_user set logo = 'static/img/logo-excitem.png' WHERE userId = 1"),
      queryInterface.sequelize.query("UPDATE auth_user set logo = 'static/img/logo-wapt.png' WHERE userId = 1249"),
    ];
  },
  down: function (queryInterface, Sequelize) {}
};
