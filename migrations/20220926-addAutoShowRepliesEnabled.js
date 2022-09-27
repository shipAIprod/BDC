'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    const defaultField = '`default`';
    return queryInterface.sequelize.query(`
      INSERT INTO features
        (name, displayName, extra, description, hidden, ${defaultField}) 
      VALUES 
        ('autoShowRepliesEnabled', 'Show replies automatically', 0, '', 1, 1);
    `)
  },
  down: (queryInterface, Sequelize) => {}
};