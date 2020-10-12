'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      UPDATE assets
      INNER JOIN templates ON templates.assetId = assets.id
      SET assets.uri = '/static/img/nextGen.png'
      WHERE templates.title = 'nextGen';`);
  },
  down: (queryInterface, Sequelize) => {}
};
