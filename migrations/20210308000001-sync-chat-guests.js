'use strict';
const { syncUsers } = require('../src/lib/chat');

const channelGroups = [
  'excitem'
];

module.exports = {
  up: async (queryInterface, Sequelize) => {
    for (let channelGroup of channelGroups) {
      await syncUsers(channelGroup);
    }
  },
  down: (queryInterface, Sequelize) => { }
};
