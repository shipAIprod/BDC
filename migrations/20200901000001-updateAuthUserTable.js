'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    queryInterface.sequelize.query(`UPDATE 
        auth_user
      JOIN 
        medium_tokens ON auth_user.id = medium_tokens.userId
      SET 
        auth_user.password = null`);
  },
  down: (queryInterface, Sequelize) => {}
};
