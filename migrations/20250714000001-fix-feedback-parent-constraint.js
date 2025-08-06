'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Handle feedback.parentFeedbackId constraint
    const [feedbackConstraints] = await queryInterface.sequelize.query(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE 
        TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'feedback'
        AND CONSTRAINT_NAME = 'feedback_parentFeedbackId_foreign_idx'
    `);

    const feedbackConstraintExists = feedbackConstraints[0].count > 0;

    if (feedbackConstraintExists) {
      try {
        await queryInterface.removeConstraint('feedback', 'feedback_parentFeedbackId_foreign_idx');
      } catch (error) {
        // Constraint might already be dropped
      }
    }

    // Add the feedback constraint with CASCADE DELETE
    try {
      await queryInterface.addConstraint('feedback', {
        fields: ['parentFeedbackId'],
        type: 'foreign key',
        name: 'feedback_parentFeedbackId_foreign_idx',
        references: {
          table: 'feedback',
          field: 'feedbackId',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    } catch (error) {
      throw error;
    }

    // Handle feedback_voters.feedbackId constraint
    const [voterConstraints] = await queryInterface.sequelize.query(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE 
        TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'feedback_voters'
        AND CONSTRAINT_NAME = 'feedback_voters_feedbackId_foreign_idx'
    `);

    const voterConstraintExists = voterConstraints[0].count > 0;

    if (voterConstraintExists) {
      try {
        await queryInterface.removeConstraint(
          'feedback_voters',
          'feedback_voters_feedbackId_foreign_idx',
        );
      } catch (error) {
        // Constraint might already be dropped
      }
    }

    // Add the feedback_voters constraint with CASCADE DELETE
    try {
      await queryInterface.addConstraint('feedback_voters', {
        fields: ['feedbackId'],
        type: 'foreign key',
        name: 'feedback_voters_feedbackId_foreign_idx',
        references: {
          table: 'feedback',
          field: 'feedbackId',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    } catch (error) {
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the CASCADE constraints
    try {
      await queryInterface.removeConstraint('feedback', 'feedback_parentFeedbackId_foreign_idx');
    } catch (error) {
      // Constraint might not exist
    }

    try {
      await queryInterface.removeConstraint(
        'feedback_voters',
        'feedback_voters_feedbackId_foreign_idx',
      );
    } catch (error) {
      // Constraint might not exist
    }

    // Add them back without CASCADE (original behavior)
    try {
      await queryInterface.addConstraint('feedback', {
        fields: ['parentFeedbackId'],
        type: 'foreign key',
        name: 'feedback_parentFeedbackId_foreign_idx',
        references: {
          table: 'feedback',
          field: 'feedbackId',
        },
      });
    } catch (error) {
      // Handle error if needed
    }

    try {
      await queryInterface.addConstraint('feedback_voters', {
        fields: ['feedbackId'],
        type: 'foreign key',
        name: 'feedback_voters_feedbackId_foreign_idx',
        references: {
          table: 'feedback',
          field: 'feedbackId',
        },
      });
    } catch (error) {
      // Handle error if needed
    }
  },
};
