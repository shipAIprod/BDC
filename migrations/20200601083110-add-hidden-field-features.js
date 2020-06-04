'use strict';


module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'features',
      'hidden',
      Sequelize.BOOLEAN
    ).then(() =>
      queryInterface.sequelize.query(`UPDATE features SET hidden=false`)
    ),
  down: (queryInterface, Sequelize) => {}
};
