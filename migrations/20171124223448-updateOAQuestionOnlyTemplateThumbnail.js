'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.sequelize.query(`
        UPDATE assets SET uri = '/static/img/instructions-question-only.png' WHERE label = 'Question with CTA'
      `),
      queryInterface.sequelize.query(`
        UPDATE templates SET assetId = (SELECT id FROM assets where label = 'Question with CTA') WHERE title = 'instructionsQuestionOnlyOA'
      `)
    ];
    //
  },

  down: function (queryInterface, Sequelize) {}
};
