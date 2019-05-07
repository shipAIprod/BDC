'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 22,
          title: 'skyWithImages',
          name: 'Sky With Images',
          assetId: 31,
          hidden: true,
          type: 'play',
          class: 'list'
        },
        {
          templateId: 23,
          title: 'skyPlain',
          name: 'Sky',
          assetId: 31,
          hidden: true,
          type: 'play',
          class: 'list'
        },
        {
          templateId: 24,
          title: 'skyYesNo',
          name: 'Sky Yes/No',
          assetId: 31,
          hidden: true,
          type: 'play',
          class: 'twoOptions'
        },
        {
          templateId: 25,
          title: 'skyLowerThirdQuestion',
          name: 'Sky Lower Third Question',
          assetId: 31,
          hidden: true,
          type: 'on-air',
          class: 'instructions'
        },
        {
          templateId: 26,
          title: 'skyLowerThirdResults',
          name: 'Sky Lower Third Results',
          assetId: 31,
          hidden: true,
          type: 'on-air',
          class: 'results'
        },
        {
          templateId: 27,
          title: 'skyResults',
          name: 'Sky Results',
          assetId: 31,
          hidden: true,
          type: 'on-air',
          class: 'results'
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/skyWithImages.png',
          type: 'template',
          label: 'Sky With Images'
        },
        {
          uri: '/static/img/skyPlain.png',
          type: 'template',
          label: 'Sky'
        },
        {
          uri: '/static/img/skyYesNo.png',
          type: 'template',
          label: 'Sky Yes/No'
        },
        {
          uri: '/static/img/skyLowerThirdQuestion.png',
          type: 'template',
          label: 'Sky Lower Third Question'
        },
        {
          uri: '/static/img/skyLowerThirdResults.png',
          type: 'template',
          label: 'Sky Lower Third Results'
        },
        {
          uri: '/static/img/skyResults.png',
          type: 'template',
          label: 'Sky Results'
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 21
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 21
      `)
    ]);
  },

  down: function (queryInterface, Sequelize) {
  }
};
