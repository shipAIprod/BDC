'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add new columns to web_poll table
    await queryInterface.addColumn('web_poll', 'stopTimeStamp', {
      type: Sequelize.BIGINT,
      allowNull: true,
    });

    await queryInterface.addColumn('web_poll', 'streamingStart', {
      type: Sequelize.BIGINT,
      allowNull: true,
    });

    // Add new column to authentication_users table
    await queryInterface.addColumn('authentication_users', 'picture', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Add new columns to feedback table
    await queryInterface.addColumn('feedback', 'hasReply', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('feedback', 'parentFeedbackId', {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: 'feedback',
        key: 'feedbackId',
      },
    });

    // Modify message column in feedback table
    await queryInterface.changeColumn('feedback', 'message', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    //  Remove columns from poll table that were moved to other tables
    await queryInterface.removeColumn('polls', 'anonymityEnabled');
    await queryInterface.removeColumn('polls', 'authenticationMethods');
    await queryInterface.removeColumn('polls', 'CMS_ON');
    await queryInterface.removeColumn('polls', 'created');
    await queryInterface.removeColumn('polls', 'FB_ON');
    await queryInterface.removeColumn('polls', 'generalLimit');
    await queryInterface.removeColumn('polls', 'generalLimitPeriod');
    await queryInterface.removeColumn('polls', 'isOptInEnabled');
    await queryInterface.removeColumn('polls', 'isScheduled');
    await queryInterface.removeColumn('polls', 'lastUpdated');
    await queryInterface.removeColumn('polls', 'optInText');
    await queryInterface.removeColumn('polls', 'options');
    await queryInterface.removeColumn('polls', 'phoneNumber');
    await queryInterface.removeColumn('polls', 'profanityFilterEnabled');
    await queryInterface.removeColumn('polls', 'question');
    await queryInterface.removeColumn('polls', 'schedule');
    await queryInterface.removeColumn('polls', 'SMS_ON');
    await queryInterface.removeColumn('polls', 'textReply');
    await queryInterface.removeColumn('polls', 'textReplyEnabled');
    await queryInterface.removeColumn('polls', 'TW_ON');
    await queryInterface.removeColumn('polls', 'WEB_ON');
  },

  down: async (queryInterface, Sequelize) => {
    // Remove new columns from web_poll table
    await queryInterface.removeColumn('web_poll', 'stopTimeStamp');
    await queryInterface.removeColumn('web_poll', 'streamingStart');

    // Remove new column from authentication_users table
    await queryInterface.removeColumn('authentication_users', 'picture');

    // Remove new columns from feedback table
    await queryInterface.removeColumn('feedback', 'hasReply');
    await queryInterface.removeColumn('feedback', 'parentFeedbackId');

    // Revert message column in feedback table
    await queryInterface.changeColumn('feedback', 'message', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Add back removed columns to polls table
    await queryInterface.addColumn('polls', 'anonymityEnabled', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'authenticationMethods', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'CMS_ON', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'created', {
      type: Sequelize.BIGINT,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'FB_ON', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'generalLimit', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'generalLimitPeriod', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'isOptInEnabled', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'isScheduled', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'lastUpdated', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'optInText', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'options', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'phoneNumber', {
      type: Sequelize.BIGINT,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'profanityFilterEnabled', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'question', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'schedule', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'SMS_ON', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'textReply', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'textReplyEnabled', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'TW_ON', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
    await queryInterface.addColumn('polls', 'WEB_ON', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
  },
};
