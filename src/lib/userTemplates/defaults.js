import UserTemplateProperties from '../../models/user_template_properties';

/**
 * Default branding keys per templateId for `user_template_properties`.
 * @see migrations/20260427120000-seed-default-user-template-properties.js
 */
export const TEMPLATE_DEFAULTS = {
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

export const getTemplateDefaults = (templateId) => TEMPLATE_DEFAULTS[Number(templateId)] || null;

/**
 * @param {Array<{ id: number, templateId: number }>} userTemplates
 * @returns {Array<{ userTemplateId: number, key: string, value: string }>}
 */
export const buildDefaultPropertyRows = (userTemplates) => {
  const rows = [];
  for (const userTemplate of userTemplates) {
    const userTemplateId = Number(userTemplate.id);
    const templateId = Number(userTemplate.templateId);
    const defaults = getTemplateDefaults(templateId);
    if (!defaults) continue;
    for (const [key, value] of Object.entries(defaults)) {
      rows.push({ userTemplateId, key, value: String(value) });
    }
  }
  return rows;
};

/**
 * Inserts only missing property rows (ignoreDuplicates).
 * @param {Array<{ id: number, templateId: number }>} userTemplates
 */
export const seedDefaultUserTemplateProperties = async (userTemplates) => {
  if (!userTemplates || !userTemplates.length) return;

  const rows = buildDefaultPropertyRows(userTemplates);
  if (!rows.length) return;

  await UserTemplateProperties.bulkCreate(rows, { ignoreDuplicates: true });
};
