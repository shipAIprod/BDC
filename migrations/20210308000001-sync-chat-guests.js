'use strict';
const { syncUsers } = require('../src/lib/chat');

const channelGroups = [
  'excitem'
];

module.exports = {
  up: async (queryInterface, Sequelize) => {
    for (const channelGroup of channelGroups) {
      console.log(channelGroup);
      await syncUsers(channelGroup);
    }
  },
  down: (queryInterface, Sequelize) => { }
};
