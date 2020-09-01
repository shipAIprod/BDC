'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.sequelize.query(`ALTER TABLE 
          auth_user
        CHANGE COLUMN 
          password password CHAR(255) NULL;`)
    ]);
  },
  down: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.sequelize.query(`ALTER TABLE 
          auth_user
        CHANGE COLUMN 
          password password CHAR(255) NOT NULL;`)
    ]);
  }
};
