/**
 * UserTemplateProperties keys for template branding (Option 1 - minimal approach).
 * These keys are used to store branding values per user-template association.
 *
 * @see docs/BRANDING_TEMPLATE_KEYS.md
 */
export const BRANDING_KEYS = Object.freeze({
  LOGO_ASSET_ID: 'logoAssetId',
  BRANDING_IMAGE_ASSET_ID: 'brandingImageAssetId',
  questionTextColor: 'questionTextColor',
  answerBorderColor: 'answerBorderColor',
  answerTextColor: 'answerTextColor',
  answerBackgroundColor: 'answerBackgroundColor',
  hoverAnswerBackgroundColor: 'hoverAnswerBackgroundColor',
  hoverAnswerTextColor: 'hoverAnswerTextColor',
  FONT_FAMILY: 'fontFamily',
  FONT_PROVIDER: 'fontProvider',
  SELECTED_BACKGROUND: 'selectedBackground',
  CORNER_STYLE: 'cornerStyle',
  CHART_TYPE: 'chartType',
  DARK_MODE: 'darkMode',
  SHOW_AUDIENCE: 'showAudience'
});

export const ALL_KEYS = Object.values(BRANDING_KEYS);
