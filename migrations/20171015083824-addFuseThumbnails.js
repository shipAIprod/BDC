'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.bulkInsert('assets',[
      { uri: '/static/img/thinList.png', type: 'template', label: 'Short Options'},
      { uri: '/static/img/thinListWithImages.png', type: 'template', label: 'Short Options With Images'},
      { uri: '/static/img/twoOption.png', type: 'template', label: 'Two Options Circular'},
      { uri: '/static/img/YesNo.png', type: 'template', label: 'Yes / No'}
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
