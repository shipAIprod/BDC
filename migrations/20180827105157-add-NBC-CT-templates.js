'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 49,
          title: 'NBCCTLT1',
          name: 'NBC CT LT 1',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        },
        {
          templateId: 50,
          title: 'NBCCTLT12Opts',
          name: 'NBC CT LT 1 (2 options)',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        },
        {
          templateId: 51,
          title: 'NBCCTLT1Images',
          name: 'NBC CT LT 1 (images)',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        },
        {
          templateId: 52,
          title: 'NBCCT1',
          name: 'NBC CT 1 (General)',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
        {
          templateId: 53,
          title: 'NBCCT2Opts',
          name: 'NBC CT 1 (2 Options)',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
        {
          templateId: 54,
          title: 'NBCCTYesNo',
          name: 'NBC CT 1 (Yes/No)',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/NBCCTLT1.png',
          type: 'template',
          label: 'NBC CT LT 1',
          hidden: 1,
        },
        {
          uri: '/static/img/NBCCTLT12Opts.png',
          type: 'template',
          label: 'NBC CT LT 1 (2 options)',
          hidden: 1,
        },
        {
          uri: '/static/img/NBCCTLT1Images.png',
          type: 'template',
          label: 'NBC CT LT 1 (images)',
          hidden: 1,
        },
        {
          uri: '/static/img/NBCCT1.png',
          type: 'template',
          label: 'NBC CT 1 (General)',
          hidden: 1,
        },
        {
          uri: '/static/img/NBCCT2Opts.png',
          type: 'template',
          label: 'NBC CT 1 (2 Options)',
          hidden: 1,
        },
        {
          uri: '/static/img/NBCCTYesNo.png',
          type: 'template',
          label: 'NBC CT 1 (Yes/No)',
          hidden: 1,
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 48
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 48
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
