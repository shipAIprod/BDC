'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if columns exist before adding them
    const webPollColumns = await queryInterface.describeTable('web_poll');
    const authUserColumns = await queryInterface.describeTable('authentication_users');
    const feedbackColumns = await queryInterface.describeTable('feedback');
    const pollsColumns = await queryInterface.describeTable('polls');

    // Add new columns to web_poll table if they don't exist
    if (!webPollColumns.stopTimeStamp) {
      await queryInterface.addColumn('web_poll', 'stopTimeStamp', {
        type: Sequelize.BIGINT,
        allowNull: true,
      });
    }

    if (!webPollColumns.streamingStart) {
      await queryInterface.addColumn('web_poll', 'streamingStart', {
        type: Sequelize.BIGINT,
        allowNull: true,
      });
    }

    // Add new column to authentication_users table if it doesn't exist
    if (!authUserColumns.picture) {
      await queryInterface.addColumn('authentication_users', 'picture', {
        type: Sequelize.STRING,
        allowNull: true,
      });
    }

    // Add new columns to feedback table if they don't exist
    if (!feedbackColumns.hasReply) {
      await queryInterface.addColumn('feedback', 'hasReply', {
        type: Sequelize.INTEGER,
        allowNull: true,
      });
    }

    if (!feedbackColumns.parentFeedbackId) {
      await queryInterface.addColumn('feedback', 'parentFeedbackId', {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'feedback',
          key: 'feedbackId',
        },
      });
    }

    // Modify message column in feedback table
    await queryInterface.changeColumn('feedback', 'message', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    //  Remove columns from poll table that were moved to other tables
    const columnsToRemove = [
      'anonymityEnabled',
      'authenticationMethods',
      'CMS_ON',
      'created',
      'FB_ON',
      'generalLimit',
      'generalLimitPeriod',
      'isOptInEnabled',
      'isScheduled',
      'lastUpdated',
      'optInText',
      'options',
      'phoneNumber',
      'profanityFilterEnabled',
      'question',
      'schedule',
      'SMS_ON',
      'textReply',
      'textReplyEnabled',
      'TW_ON',
      'WEB_ON',
    ];

    for (const column of columnsToRemove) {
      if (pollsColumns[column]) {
        await queryInterface.removeColumn('polls', column);
      }
    }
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
