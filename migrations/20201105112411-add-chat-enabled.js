'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    const defaultField = '`default`';
    return queryInterface.sequelize.query(`
      INSERT INTO features
        (name, displayName, extra, description, hidden, ${defaultField}) 
      VALUES 
        ('chat', 'Chat', 0, '', 1, 1);
    `)
  },
  down: (queryInterface, Sequelize) => {}
};

