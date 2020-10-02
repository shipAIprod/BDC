'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('assets', [
      {uri : '/c702ec88-3091-4f3e-a181-d399fbb48818.jpg', type: 'background', label: 'Stellarium', hidden: false },
      {uri : '/b487b7a1-454c-4e88-9c44-913c62a639f6.jpg', type: 'background', label: 'Tranquility', hidden: false },
      {uri : '/b775f707-a486-4642-abb0-626b74cc5d5c.jpg', type: 'background', label: 'Horizon', hidden: false },
      {uri : '/a6687569-8c86-4b44-9b59-f5c1478ae97c.jpg', type: 'background', label: 'Vivacity', hidden: false },
      {uri : '/18f9da57-4108-44b7-9907-c9e916b8f927.jpg', type: 'background', label: 'Mirage', hidden: false },
      {uri : '/3f4e682e-05f5-4895-885a-74726fb8b433.jpg', type: 'background', label: 'Riddle', hidden: false },
      {uri : '/10ecf04c-2f03-45ea-8b35-1cfb6d99312f.jpg', type: 'background', label: 'Dawn', hidden: false },
      {uri : '/933f1183-4615-4c7c-bf5c-dfacad9b85be.jpg', type: 'background', label: 'Erudition', hidden: false },
      {uri : '/9cea0a5d-34ef-4365-9b27-568d11cdd2c4.jpg', type: 'background', label: 'Botany', hidden: false },
    ]);
  },

  down: function (queryInterface, Sequelize) {
  }
};