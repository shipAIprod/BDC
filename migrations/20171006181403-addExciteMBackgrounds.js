'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.bulkInsert('assets', [
      {uri : '/ecfc764cbf70ae929dd64d93c855f2fc.jpg', type: 'background', label: 'ExM-Stones 1', hidden: true},
      {uri : '/90d89875df714e88e99780cbcabd4f9e.jpg', type: 'background', label: 'ExM-Stars 1', hidden: true},
      {uri : '/8a2e2189b08da647be0b82f2a915324e.jpg', type: 'background', label: 'ExM-Sports 1', hidden: true},
    ]);
  },

  down: function (queryInterface, Sequelize) {
  }
};