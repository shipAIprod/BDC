'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('engagement_folders', {
      id: {
        type: Sequelize.STRING,
        primaryKey: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
      },
      label: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      labelLowerCase: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      imageUrl: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      position: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      deleted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      dateCreated: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      dateModified: {
        type: Sequelize.DATE,
        allowNull: false,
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

    await queryInterface.sequelize.query(
      `ALTER TABLE engagement_folders
       MODIFY id VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL;`
    );

    await queryInterface.addColumn('polls', 'folderId', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('poll_groups', 'folderId', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      `ALTER TABLE polls
       MODIFY folderId VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;`
    );

    await queryInterface.sequelize.query(
      `ALTER TABLE poll_groups
       MODIFY folderId VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;`
    );

    await queryInterface.sequelize.query(
      `ALTER TABLE polls
       ADD CONSTRAINT polls_folderId_foreign_idx
       FOREIGN KEY (folderId) REFERENCES engagement_folders(id)
       ON DELETE SET NULL ON UPDATE CASCADE;`
    );

    await queryInterface.sequelize.query(
      `ALTER TABLE poll_groups
       ADD CONSTRAINT poll_groups_folderId_foreign_idx
       FOREIGN KEY (folderId) REFERENCES engagement_folders(id)
       ON DELETE SET NULL ON UPDATE CASCADE;`
    );
  },

  down: async (queryInterface) => {
    await queryInterface.sequelize.query(
      'ALTER TABLE poll_groups DROP FOREIGN KEY poll_groups_folderId_foreign_idx;'
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE polls DROP FOREIGN KEY polls_folderId_foreign_idx;'
    );
    await queryInterface.removeColumn('poll_groups', 'folderId');
    await queryInterface.removeColumn('polls', 'folderId');
    await queryInterface.dropTable('engagement_folders');
  },
};
