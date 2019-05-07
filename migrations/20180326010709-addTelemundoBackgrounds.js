'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('assets', [
        {uri: '/MRz8I1TUau3issWkzRSKzUlZXljnvq.jpg', type: 'background', label: 'WNJU Blue Gradient', hidden: true},
        {uri: '/b2CPYVgXAdZvDYsGtUbtWQa1rrbwcg.jpg', type: 'background', label: 'WNJU Blue Solid', hidden: true},
        {uri: '/2UZ0VzwluQeudwvkpq57t83ZsBAGXa.jpg', type: 'background', label: 'WNJU Red Gradient', hidden: true},
        {uri: '/Cd1WZE8IsuWWP59fFklMZZX0rOfREq.jpg', type: 'background', label: 'WNJU Red Solid', hidden: true}
      ])
    ]);
  },

  down: function (queryInterface, Sequelize) {
  }
};
