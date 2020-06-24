'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    const records = [
      { name: 'audienceQa', displayName: 'Audience Q&A', extra: 0, description: '', hidden: 1 },
      { name: 'feedbackUpvotingEnabled', displayName: 'Social Voting', extra: 0, description: '', hidden: 1 },
      { name: 'feedbackModerationEnabled', displayName: 'Moderation', extra: 0, description: '', hidden: 1 },
      { name: 'profanityFilterEnabled', displayName: 'Profanity Filter', extra: 0, description: '', hidden: 1 },
      { name: 'anonymityEnabled', displayName: 'Anonymous', extra: 0, description: '', hidden: 1 }
    ];

    return Promise.all(
      records.map(replacements => queryInterface.sequelize.query(`
        INSERT INTO features
        (name, displayName, extra, description, hidden) VALUES (:name, :displayName, :extra, :description, :hidden)
      `, { replacements }))
    );
  },

  down: (queryInterface, Sequelize) => {
  }
};