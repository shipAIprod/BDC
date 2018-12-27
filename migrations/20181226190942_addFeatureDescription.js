'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.addColumn(
        'features',
        'description', {
          type: Sequelize.STRING,
          allowNull: true
        }
      )
      .then(() =>
        Promise.all([
            {
              name: 'unlimitedQs',
              description: 'No limit to the number of questions you create. The only limit applies is how many votes or responses we collect'
            },
            {
              name: 'smsVote',
              description: 'Your audience will participate by texting a local phone number'
            },
            {
              name: 'webVote',
              description: 'Your audience will participate by going to swiftpolling.com or a shorter URL and then enter a unique event code'
            },
            {
              name: 'PPTIntegration',
              description: 'Add polls to your PowerPoint slides by generating a special link'
            },
            {
              name: 'allQsTypes',
              description: 'All available formats will be available'
            },
            {
              name: 'qa',
              description: 'Allow your audience to send in their comments or questions in an open-ended format'
            },
            {
              name: 'moderation',
              description: 'The ability to moderate questions or comments as they arrive and highlight or moderate before it is presented to your audience'
            },
            {
              name: 'analytics',
              description: 'Access to all of the data of your polls during and after your event'
            },
            {
              name: 'unlimitedSurveys',
              description: 'The ability to link polls to each other and form a survey. This is ideal for collecting feedback via an email after the event'
            },
            {
              name: 'exports',
              description: 'Your event support manager will provide you the data in an excel format upon request'
            },
            {
              name: 'branding',
              description: 'Add your logo to the presentation display. Please connect with your event support manager in advance'
            },
            {
              name: 'manager',
              description: 'Dedicated event support manager to help with tips and recommendations for your event'
            },
            {
              name: 'helpCenter',
              description: 'Learn from tutorials, best practises, and FAQs'
            },
            {
              name: 'emailSupport',
              description: 'Email us your questions, and we will respond within an hour'
            },
            {
              name: 'phoneSupport',
              description: 'Ensure a great event with our premium support service'
            }
          ].map((r) => queryInterface.sequelize.query(`
            UPDATE features
            SET description = :description
            WHERE name = :name
          `, {
            replacements: r
          }))
        )
      );
  },
  down: function(queryInterface, Sequelize) {}
};
