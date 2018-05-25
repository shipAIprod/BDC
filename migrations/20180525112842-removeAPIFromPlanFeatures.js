'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      DELETE A FROM plan_features as A JOIN features AS B ON A.featureId = B.id WHERE B.name = 'apiAccess'
    `)
    .then(() => {
      return queryInterface.sequelize.query(`
        DELETE FROM features WHERE name = 'apiAccess'
      `);
    });
  },
  down: function (queryInterface, Sequelize) {}
};