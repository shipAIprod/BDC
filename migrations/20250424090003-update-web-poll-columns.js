'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('web_poll', 'scheduledStart', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'scheduledStop', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'correctOptionPoints', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'nextLinkButtonTitle', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'storyLinkImage', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'storyLinkText', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'storyLinkUrl', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('web_poll', 'scheduledStart', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'scheduledStop', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'correctOptionPoints', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'nextLinkButtonTitle', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'storyLinkImage', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'storyLinkText', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.changeColumn('web_poll', 'storyLinkUrl', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
  },
};
