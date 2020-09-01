'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`UPDATE 
        auth_user
      JOIN 
        medium_tokens ON auth_user.userId = medium_tokens.userId
      SET 
        auth_user.password = null`);
  },
  down: (queryInterface, Sequelize) => {}
};
