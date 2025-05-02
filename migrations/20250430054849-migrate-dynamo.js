'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Create polls voters table
    await queryInterface.createTable('poll_voters', {
      voterId: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      voteId: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      dateTime: Sequelize.DATE,
      isAnonymous: Sequelize.TINYINT,
      optionId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'poll_options',
          key: 'id',
        },
      },
      optionText: Sequelize.STRING,
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      source: Sequelize.STRING,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create voter points table
    await queryInterface.createTable('voter_points', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      voterId: {
        type: Sequelize.UUID,
        references: {
          model: 'poll_voters',
          key: 'voterId',
        },
      },
      accountName: Sequelize.STRING,
      history: Sequelize.JSON,
      lastUpdatedAt: Sequelize.STRING,
      points: Sequelize.FLOAT,
      pollGroupsPoints: Sequelize.JSON,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create vote logs table (restoring poll_options relationship)
    await queryInterface.createTable('vote_logs', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      voterId: {
        type: Sequelize.UUID,
        references: {
          model: 'poll_voters',
          key: 'voterId',
        },
      },
      voteId: Sequelize.STRING,
      accountName: Sequelize.STRING,
      answer: Sequelize.STRING,
      dateTime: Sequelize.STRING,
      endTimeStamp: Sequelize.STRING,
      optionId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'poll_options',
          key: 'id',
        },
      },
      points: Sequelize.INTEGER,
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      startTimeStamp: Sequelize.STRING,
      weight: Sequelize.INTEGER,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create active Twitter polls table
    await queryInterface.createTable('active_twitter_polls', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      optionId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'poll_options',
          key: 'id',
        },
      },
      hashtag: Sequelize.STRING,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create analytics option source table
    await queryInterface.createTable('analytics_option_source', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      CMS: Sequelize.JSON,
      FB: Sequelize.JSON,
      Overall: Sequelize.JSON,
      SMS: Sequelize.JSON,
      TW: Sequelize.JSON,
      WEB: Sequelize.JSON,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create serverless authentication user table
    await queryInterface.createTable('authentication_users', {
      userId: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      accountName: Sequelize.STRING,
      birthday: Sequelize.STRING,
      email: Sequelize.STRING,
      externalToken: Sequelize.STRING,
      extras: Sequelize.JSON,
      lastLoginDate: {
        type: Sequelize.DATE,
      },
      loginWithoutPass: Sequelize.BOOLEAN,
      name: Sequelize.STRING,
      password: Sequelize.STRING,
      provider: Sequelize.STRING,
      tokenExpireDate: {
        type: Sequelize.DATE,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create chat settings table
    await queryInterface.createTable('chat_settings', {
      chatId: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      bodyBackgroundColor: Sequelize.STRING,
      channelHeaderBackgroundColor: Sequelize.STRING,
      channelHeaderBorderColor: Sequelize.STRING,
      channelHeaderBorderWidth: Sequelize.STRING,
      channelHeaderLabelColor: Sequelize.STRING,
      chatProfanityFilter: Sequelize.BOOLEAN,
      directChannelLabel: Sequelize.STRING,
      enableProtectedDomains: Sequelize.BOOLEAN,
      groupChannelLabel: Sequelize.BOOLEAN,
      initializingChatLabel: Sequelize.STRING,
      inputBackgroundColor: Sequelize.STRING,
      messageAttachments: Sequelize.BOOLEAN,
      messageEmojis: Sequelize.BOOLEAN,
      messageQuickReactions: Sequelize.JSON,
      protectedDomains: Sequelize.JSON,
      publicMode: Sequelize.BOOLEAN,
      sidebarBackgroundColor: Sequelize.STRING,
      sidebarHeadingLabelColor: Sequelize.STRING,
      sidebarItemActiveBackgroundColor: Sequelize.STRING,
      sidebarItemActiveLabelColor: Sequelize.STRING,
      sidebarItemLabelColor: Sequelize.STRING,
      sidebarLogo: Sequelize.STRING,
      sidebarTagline: Sequelize.STRING,
      signUpHeaderLabel: Sequelize.STRING,
      userCardMetaEmail: Sequelize.BOOLEAN,
      userDirectMessaging: Sequelize.BOOLEAN,
      verifiedIconColor: Sequelize.STRING,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create chat guests table
    await queryInterface.createTable('chat_guests', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: Sequelize.UUID,
        references: {
          model: 'authentication_users',
          key: 'userId',
        },
      },
      chatId: {
        type: Sequelize.UUID,
        references: {
          model: 'chat_settings',
          key: 'chatId',
        },
      },
      avatar: Sequelize.STRING,
      bio: Sequelize.STRING,
      email: Sequelize.STRING,
      externalId: Sequelize.STRING,
      facebookUrl: Sequelize.STRING,
      name: Sequelize.STRING,
      phone: Sequelize.STRING,
      sponsor: Sequelize.BOOLEAN,
      title: Sequelize.STRING,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create cleared phone numbers table
    await queryInterface.createTable('cleared_phone_numbers', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      voterId: {
        type: Sequelize.UUID,
        references: {
          model: 'poll_voters',
          key: 'voterId',
        },
      },
      userId: {
        type: Sequelize.UUID,
        references: {
          model: 'authentication_users',
          key: 'userId',
        },
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create feedback table
    await queryInterface.createTable('feedback', {
      feedbackId: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      accountId: Sequelize.BIGINT,
      accountIdType: Sequelize.STRING,
      author: Sequelize.STRING,
      authorEmail: Sequelize.STRING,
      authorName: Sequelize.STRING,
      isAnonymous: Sequelize.INTEGER,
      message: Sequelize.STRING,
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      receivedTimeStamp: Sequelize.DATE,
      source: Sequelize.STRING,
      starredTimeStamp: Sequelize.DATE,
      state: Sequelize.STRING,
      type: Sequelize.STRING,
      userId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
      },
      voteCount: Sequelize.INTEGER,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create feedback voters table
    await queryInterface.createTable('feedback_voters', {
      voteId: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      feedbackId: {
        type: Sequelize.UUID,
        references: {
          model: 'feedback',
          key: 'feedbackId',
        },
      },
      dateTime: Sequelize.DATE,
      voterId: {
        type: Sequelize.UUID,
        references: {
          model: 'poll_voters',
          key: 'voterId',
        },
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create keywords table
    await queryInterface.createTable('keywords', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      keyword: Sequelize.STRING,
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      optionId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'poll_options',
          key: 'id',
        },
      },
      optionText: Sequelize.STRING,
      userId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create IVR prompts table
    await queryInterface.createTable('ivr_prompts', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      phoneNumber: Sequelize.BIGINT,
      alreadyVoted: Sequelize.STRING,
      callback: Sequelize.BOOLEAN,
      invalid: Sequelize.STRING,
      language: Sequelize.BOOLEAN,
      noActive: Sequelize.STRING,
      prevent: Sequelize.BOOLEAN,
      thankYou: Sequelize.STRING,
      welcome: Sequelize.STRING,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create option points table
    await queryInterface.createTable('option_points', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      optionId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'poll_options',
          key: 'id',
        },
      },
      points: Sequelize.INTEGER,
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create password reset codes table
    await queryInterface.createTable('password_reset_codes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: Sequelize.UUID,
        references: {
          model: 'authentication_users',
          key: 'userId',
        },
      },
      resetCode: Sequelize.STRING,
      expireDate: Sequelize.DATE,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create whitelist table
    await queryInterface.createTable('whitelist', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      userId: {
        type: Sequelize.UUID,
        references: {
          model: 'authentication_users',
          key: 'userId',
        },
      },
      dateCreated: Sequelize.DATE,
      dateModified: Sequelize.DATE,
      name: Sequelize.STRING,
      participants: Sequelize.JSON,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create poll groups table
    await queryInterface.createTable('poll_groups', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      badgeImage: Sequelize.STRING,
      brandingImage: Sequelize.STRING,
      brandingLink: Sequelize.STRING,
      brandingName: Sequelize.STRING,
      dateCreated: Sequelize.STRING,
      dateModified: Sequelize.STRING,
      deleted: Sequelize.BOOLEAN,
      gameLogo: Sequelize.JSON,
      groupArticles: Sequelize.BOOLEAN,
      groupResults: Sequelize.BOOLEAN,
      isOptInEnabled: Sequelize.BOOLEAN,
      label: Sequelize.STRING,
      labelLowerCase: Sequelize.STRING,
      leaderboardEnabled: Sequelize.BOOLEAN,
      optInText: Sequelize.STRING,
      pollsWithCustomStyling: Sequelize.JSON,
      scoring: Sequelize.STRING,
      showCongrats: Sequelize.BOOLEAN,
      timingContext: Sequelize.STRING,
      userId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
      },
      whitelistId: {
        type: Sequelize.UUID,
        references: {
          model: 'whitelist',
          key: 'id',
        },
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create scheduled tasks table
    await queryInterface.createTable('scheduled_tasks', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      taskId: Sequelize.STRING,
      email: Sequelize.STRING,
      isProcessed: Sequelize.INTEGER,
      payload: Sequelize.JSON,
      type: Sequelize.STRING,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create trusted domains table
    await queryInterface.createTable('trusted_domains', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      url: Sequelize.STRING,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create uptime domains table
    await queryInterface.createTable('uptime_domains', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      url: Sequelize.STRING,
      httpStatus: Sequelize.INTEGER,
      method: Sequelize.STRING,
      requestDateTime: Sequelize.DATE,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create user tokens table
    await queryInterface.createTable('user_tokens', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
      },
      token: Sequelize.STRING,
      createdAt: Sequelize.STRING,
      expiresAt: Sequelize.STRING,
      producerMode: Sequelize.BOOLEAN,
      userTokenId: Sequelize.STRING,
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create web polls table
    await queryInterface.createTable('web_poll', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      answerBackgroundColor: Sequelize.STRING,
      answerTextColor: Sequelize.STRING,
      backgroundName: Sequelize.STRING,
      callToActionSelectedBackground: Sequelize.STRING,
      callToActionText: Sequelize.STRING,
      canSkip: Sequelize.BOOLEAN,
      cornerStyle: Sequelize.STRING,
      correctAnswerText: Sequelize.STRING,
      correctOptionId: Sequelize.BIGINT,
      correctOptionPoints: Sequelize.BOOLEAN,
      fontId: Sequelize.STRING,
      fontProvider: Sequelize.STRING,
      generalLimit: Sequelize.INTEGER,
      generalLimitPeriod: Sequelize.STRING,
      headerImageURI: Sequelize.STRING,
      isHorizontal: Sequelize.BOOLEAN,
      keywordsEnabled: Sequelize.BOOLEAN,
      lastModifiedDate: Sequelize.DATE,
      multiSelect: Sequelize.BOOLEAN,
      nextLinkButtonTitle: Sequelize.BOOLEAN,
      nextPollId: Sequelize.INTEGER,
      nextType: Sequelize.STRING,
      onPollClosing: Sequelize.STRING,
      playEndpoint: Sequelize.STRING,
      preloaderEnabled: Sequelize.BOOLEAN,
      product: Sequelize.STRING,
      questions: Sequelize.JSON,
      questionTextColor: Sequelize.STRING,
      resultsEnabled: Sequelize.BOOLEAN,
      resultsPageText: Sequelize.STRING,
      scheduled: Sequelize.BOOLEAN,
      scheduledStart: Sequelize.STRING,
      scheduledStop: Sequelize.STRING,
      showCorrectOption: Sequelize.BOOLEAN,
      stayTunedBackground: Sequelize.STRING,
      stayTunedTemplate: Sequelize.STRING,
      storyLinkImage: Sequelize.STRING,
      storyLinkText: Sequelize.STRING,
      storyLinkUrl: Sequelize.STRING,
      templateName: Sequelize.STRING,
      templateType: Sequelize.STRING,
      timeLimit: Sequelize.INTEGER,
      userId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
      },
      votingEnabled: Sequelize.BOOLEAN,
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Create websocket connections table
    await queryInterface.createTable('websocket_connections', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      connectionId: Sequelize.STRING,
      groupName: Sequelize.STRING,
      createdAt: Sequelize.DATE,
      domainName: Sequelize.STRING,
      expires: Sequelize.DATE,
      stage: Sequelize.STRING,
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Add all columns from Poll model
    await queryInterface.addColumn('polls', 'anonymityEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'authenticationMethods', {
      type: Sequelize.JSON,
    });

    await queryInterface.addColumn('polls', 'CMS_ON', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'FB_ON', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'generalLimit', {
      type: Sequelize.INTEGER,
    });

    await queryInterface.addColumn('polls', 'generalLimitPeriod', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('polls', 'isOptInEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'isScheduled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'optInText', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('polls', 'options', {
      type: Sequelize.JSON,
    });

    await queryInterface.addColumn('polls', 'profanityFilterEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'schedule', {
      type: Sequelize.JSON,
    });

    await queryInterface.addColumn('polls', 'SMS_ON', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'textReply', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('polls', 'textReplyEnabled', {
      type: Sequelize.INTEGER,
    });

    await queryInterface.addColumn('polls', 'TW_ON', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('polls', 'WEB_ON', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    // Add foreign key columns first
    await queryInterface.addColumn('polls', 'pollGroupId', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    await queryInterface.addColumn('polls', 'whitelistId', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    // Alter collation for both columns
    await queryInterface.sequelize.query(
      `ALTER TABLE polls 
       MODIFY pollGroupId VARCHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
       MODIFY whitelistId VARCHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;`
    );

    // Add foreign key constraints
    await queryInterface.sequelize.query(
      `ALTER TABLE polls
       ADD CONSTRAINT polls_pollGroupId_foreign_idx 
       FOREIGN KEY (pollGroupId) REFERENCES poll_groups(id) 
       ON DELETE SET NULL ON UPDATE CASCADE,
       ADD CONSTRAINT polls_whitelistId_foreign_idx 
       FOREIGN KEY (whitelistId) REFERENCES whitelist(id) 
       ON DELETE SET NULL ON UPDATE CASCADE;`
    );

    // Add all columns from User model
    await queryInterface.addColumn('auth_user', 'anonymityEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'audienceQa', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'autoShowRepliesEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'captchaEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'chat', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'chatAudioEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'chatVideoEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'feedbackModerationEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'feedbackUpvotingEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'gamify', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'gamingAuthMethods', {
      type: Sequelize.JSON,
    });

    await queryInterface.addColumn('auth_user', 'gamingPollGroups', {
      type: Sequelize.JSON,
    });

    await queryInterface.addColumn('auth_user', 'gamingScoringAlgorithm', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('auth_user', 'inviteLimit', {
      type: Sequelize.INTEGER,
    });

    await queryInterface.addColumn('auth_user', 'isChatExpired', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'lastActiveTemplate', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('auth_user', 'lastWebPollId', {
      type: Sequelize.INTEGER,
    });

    await queryInterface.addColumn('auth_user', 'leaderboardEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'notification', {
      type: Sequelize.JSON,
    });

    await queryInterface.addColumn('auth_user', 'numPollGroups', {
      type: Sequelize.INTEGER,
    });

    await queryInterface.addColumn('auth_user', 'planActivatingDate', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('auth_user', 'planLengthName', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('auth_user', 'planLimit', {
      type: Sequelize.INTEGER,
    });

    await queryInterface.addColumn('auth_user', 'profanityFilterEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('auth_user', 'responseCount', {
      type: Sequelize.INTEGER,
    });

    await queryInterface.addColumn('auth_user', 'timeZone', {
      type: Sequelize.STRING,
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove columns from users table
    await queryInterface.removeColumn('auth_user', 'anonymityEnabled');
    await queryInterface.removeColumn('auth_user', 'audienceQa');
    await queryInterface.removeColumn('auth_user', 'autoShowRepliesEnabled');
    await queryInterface.removeColumn('auth_user', 'captchaEnabled');
    await queryInterface.removeColumn('auth_user', 'chat');
    await queryInterface.removeColumn('auth_user', 'chatAudioEnabled');
    await queryInterface.removeColumn('auth_user', 'chatVideoEnabled');
    await queryInterface.removeColumn('auth_user', 'feedbackModerationEnabled');
    await queryInterface.removeColumn('auth_user', 'feedbackUpvotingEnabled');
    await queryInterface.removeColumn('auth_user', 'gamify');
    await queryInterface.removeColumn('auth_user', 'gamingAuthMethods');
    await queryInterface.removeColumn('auth_user', 'gamingPollGroups');
    await queryInterface.removeColumn('auth_user', 'gamingScoringAlgorithm');
    await queryInterface.removeColumn('auth_user', 'inviteLimit');
    await queryInterface.removeColumn('auth_user', 'isChatExpired');
    await queryInterface.removeColumn('auth_user', 'lastActiveTemplate');
    await queryInterface.removeColumn('auth_user', 'lastWebPollId');
    await queryInterface.removeColumn('auth_user', 'leaderboardEnabled');
    await queryInterface.removeColumn('auth_user', 'notification');
    await queryInterface.removeColumn('auth_user', 'numPollGroups');
    await queryInterface.removeColumn('auth_user', 'planActivatingDate');
    await queryInterface.removeColumn('auth_user', 'planLengthName');
    await queryInterface.removeColumn('auth_user', 'planLimit');
    await queryInterface.removeColumn('auth_user', 'profanityFilterEnabled');
    await queryInterface.removeColumn('auth_user', 'responseCount');
    await queryInterface.removeColumn('auth_user', 'timeZone');
    // Remove columns from polls table
    await queryInterface.removeColumn('polls', 'anonymityEnabled');
    await queryInterface.removeColumn('polls', 'authenticationMethods');
    await queryInterface.removeColumn('polls', 'CMS_ON');
    await queryInterface.removeColumn('polls', 'FB_ON');
    await queryInterface.removeColumn('polls', 'generalLimit');
    await queryInterface.removeColumn('polls', 'generalLimitPeriod');
    await queryInterface.removeColumn('polls', 'isOptInEnabled');
    await queryInterface.removeColumn('polls', 'isScheduled');
    await queryInterface.removeColumn('polls', 'optInText');
    await queryInterface.removeColumn('polls', 'options');
    await queryInterface.removeColumn('polls', 'schedule');
    await queryInterface.removeColumn('polls', 'SMS_ON');
    await queryInterface.removeColumn('polls', 'textReply');
    await queryInterface.removeColumn('polls', 'textReplyEnabled');
    await queryInterface.removeColumn('polls', 'TW_ON');
    await queryInterface.removeColumn('polls', 'WEB_ON');
    await queryInterface.removeColumn('polls', 'profanityFilterEnabled');
    await queryInterface.removeColumn('polls', 'pollGroupId');
    await queryInterface.removeColumn('polls', 'whitelistId');
    // Drop new tables in reverse order
    await queryInterface.dropTable('whitelist');
    await queryInterface.dropTable('websocket_connections');
    await queryInterface.dropTable('web_poll');
    await queryInterface.dropTable('user_tokens');
    await queryInterface.dropTable('uptime_domains');
    await queryInterface.dropTable('trusted_domains');
    await queryInterface.dropTable('serverless_authentication_user');
    await queryInterface.dropTable('scheduled_tasks');
    await queryInterface.dropTable('poll_groups');
    await queryInterface.dropTable('password_reset_codes');
    await queryInterface.dropTable('option_points');
    await queryInterface.dropTable('ivr_prompts');
    await queryInterface.dropTable('keywords');
    await queryInterface.dropTable('feedback_voters');
    await queryInterface.dropTable('feedback');
    await queryInterface.dropTable('cleared_phone_numbers');
    await queryInterface.dropTable('chat_settings');
    await queryInterface.dropTable('chat_guests');
    await queryInterface.dropTable('analytics_option_source');
    await queryInterface.dropTable('active_twitter_polls');
    await queryInterface.dropTable('vote_logs');
    await queryInterface.dropTable('voter_points');
    await queryInterface.dropTable('poll_voters');
  },
};
