'use strict';

const { QueryTypes } = require('sequelize');

/**
 * Default branding keys per templateId for `user_template_properties`.
 * Inserts only missing rows (INSERT IGNORE) for existing user_templates rows.
 */
const TEMPLATE_DEFAULTS = {
  0: {
    answerBackgroundColor: '#FFFFFF00',
    answerBorderColor: '#FFFFFF',
    answerTextColor: '#FFFFFF',
    cornerStyle: 'square',
    fontFamily: 'Inter',
    fontProvider: 'google',
    hoverAnswerBackgroundColor: '#E9602C',
    hoverAnswerTextColor: '#FFFFFF',
    questionTextColor: '#FFFFFF',
    selectedBackground: '#002C62',
  },
  1: {
    answerBackgroundColor: '#FFFFFF00',
    answerBorderColor: '#FFFFFF',
    answerTextColor: '#FFFFFF',
    cornerStyle: 'square',
    fontFamily: 'Inter',
    fontProvider: 'google',
    hoverAnswerBackgroundColor: '#FFFFFF',
    hoverAnswerTextColor: '#002C62',
    questionTextColor: '#FFFFFF',
    selectedBackground: '#002C62',
  },
  2: {
    answerBackgroundColor: '#AD14E7FF',
    answerBorderColor: '#FFFFFF00',
    answerTextColor: '#FFFFFF',
    cornerStyle: 'square',
    fontFamily: 'Inter',
    fontProvider: 'google',
    hoverAnswerBackgroundColor: '#CC54FAFF',
    hoverAnswerTextColor: '#002C62',
    questionTextColor: '#FFFFFF',
    selectedBackground: '#002C62',
  },
  3: {
    answerBackgroundColor: '#33C8E8D9',
    answerBorderColor: '#FFFFFF00',
    answerTextColor: '#FFFFFF',
    cornerStyle: 'square',
    fontFamily: 'Inter',
    fontProvider: 'google',
    hoverAnswerBackgroundColor: '#FFFFFF',
    hoverAnswerTextColor: '#002C62',
    questionTextColor: '#FFFFFF',
    selectedBackground: '#002C62',
  },
  28: {
    answerBackgroundColor: '#144AA8',
    answerBorderColor: '#FFFFFF00',
    answerTextColor: '#FFFFFF',
    cornerStyle: 'square',
    fontFamily: 'Inter',
    fontProvider: 'google',
    hoverAnswerBackgroundColor: '#222222',
    hoverAnswerTextColor: '#FFFFFF',
    questionTextColor: '#111111',
    selectedBackground: '#FFFFFF',
  },
  82: {
    answerBackgroundColor: '#FFFFFF00',
    answerBorderColor: '#FFFFFF',
    answerTextColor: '#FFFFFF',
    cornerStyle: 'round',
    fontFamily: 'Roboto',
    fontProvider: 'google',
    hoverAnswerBackgroundColor: '#FFFFFF00',
    hoverAnswerTextColor: '#FFFFFF',
    questionTextColor: '#FFFFFF',
    selectedBackground: '#3A7FCF',
  },
};

module.exports = {
  up: async (queryInterface) => {
    const sequelize = queryInterface.sequelize;
    for (const [templateIdStr, defaults] of Object.entries(TEMPLATE_DEFAULTS)) {
      const templateId = Number(templateIdStr);
      const userTemplates = await sequelize.query(
        'SELECT id FROM user_templates WHERE templateId = ?',
        { replacements: [templateId], type: QueryTypes.SELECT },
      );
      for (const row of userTemplates) {
        for (const [key, value] of Object.entries(defaults)) {
          await sequelize.query(
            'INSERT IGNORE INTO user_template_properties (`userTemplateId`, `key`, `value`) VALUES (?, ?, ?)',
            { replacements: [row.id, key, value] },
          );
        }
      }
    }
  },

  /**
   * Removes only rows that still match the seeded defaults (key + value).
   * Leaves customized values untouched.
   */
  down: async (queryInterface) => {
    const sequelize = queryInterface.sequelize;
    for (const [templateIdStr, defaults] of Object.entries(TEMPLATE_DEFAULTS)) {
      const templateId = Number(templateIdStr);
      const userTemplates = await sequelize.query(
        'SELECT id FROM user_templates WHERE templateId = ?',
        { replacements: [templateId], type: QueryTypes.SELECT },
      );
      for (const row of userTemplates) {
        for (const [key, value] of Object.entries(defaults)) {
          await sequelize.query(
            'DELETE FROM user_template_properties WHERE `userTemplateId` = ? AND `key` = ? AND `value` = ?',
            { replacements: [row.id, key, value] },
          );
        }
      }
    }
  },
};
