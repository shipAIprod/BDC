'use strict';

const records = [
     { title: 'hearst_1', hidden: true },
     { title: 'hearst_2', hidden: true },
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      UPDATE templates
      SET hidden = :hidden
      WHERE title = :title
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },
  down: function (queryInterface, Sequelize) {}
};
