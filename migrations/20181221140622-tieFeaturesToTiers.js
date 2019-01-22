'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'plan_features',
      'tierId',
      {
        type: Sequelize.INTEGER,
        allowNull: true
      }
    )
    .then(() =>
      queryInterface.sequelize.query(`
        UPDATE plan_features AS A JOIN plans AS B ON A.planId = B.id SET A.tierId = B.tierId
      `)
    )
    .then(() =>
      queryInterface.removeColumn(
        'plan_features',
        'planId'
      )
    );
  },
  down: function (queryInterface, Sequelize) {}
};
