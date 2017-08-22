'use strict';

const records = [
  { label: 'Politics White House' },
  { label: 'Politics Squares' },
  { label: 'Sports Light' },
  { label : 'Sports Dark' },
  { label: 'American Flag Light' },
  { label: 'American Flag Dark' },
  { label: 'Blue NBC' },
  { label: 'Hearst General' },
  { label: 'Red Aurora' },
  { label: 'Parchment' },
  { label: 'Dark Blue' },
  { label: 'High School Football' }
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      DELETE FROM assets
      WHERE label = :label
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },
  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
