'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(`
      UPDATE assets SET hidden = 1 WHERE label IN (
        'Generic Grid Dark',
        'Generic Light',
        'Generic Grid Light',
        'Generic Waves',
        'Generic Bubbles',
        'Politics White House',
        'Politics Squares',
        'Sports Light',
        'Sports Dark',
        'American Flag Dark',
        'Red Aurora',
        'Parchment',
        'Dark Blue',
        'High School Football',
        'Color Waves'
      );
    `),

  down: (queryInterface, Sequelize) => {}
};
