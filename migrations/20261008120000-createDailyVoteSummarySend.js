'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => queryInterface.createTable('daily_vote_summary_send', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER,
    },
    userId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    windowEnd: {
      type: Sequelize.DATE,
      allowNull: false,
    },
    createdAt: {
      allowNull: false,
      type: Sequelize.DATE,
    },
    updatedAt: {
      allowNull: false,
      type: Sequelize.DATE,
    },
  }).then(() => queryInterface.addIndex(
    'daily_vote_summary_send',
    ['userId', 'windowEnd'],
    { unique: true, name: 'daily_vote_summary_send_user_window' }
  )),

  down: (queryInterface) => queryInterface.dropTable('daily_vote_summary_send'),
};
