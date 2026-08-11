import { Op } from 'sequelize';
import Sequelize from 'sequelize';
import database from '../database.js';
import UserTemplate from '../../models/user_template.js';
import Template from '../../models/template.js';
import UserTemplateProperties from '../../models/user_template_properties.js';
import * as assetLib from '../assets/index';
import BallotError from '../errors/BallotError.js';
import { BRANDING_KEYS, ALL_KEYS } from './keys.js';
import { getTemplateDefaults } from '../userTemplates/defaults.js';

const BRANDING_KEY_SET = new Set(ALL_KEYS);
// Product rule: branding templates must always use this asset.
const DEFAULT_BRANDING_TEMPLATE_ASSET_ID = 10;

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{8}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
const ALLOWED_FONT_PROVIDERS = ['google', 'system', 'custom'];

const isValidBackground = (value) =>
  isValidHexColor(value) || typeof value === 'string';

const resolveAssetUri = async (assetId) => {
  if (!assetId) return null;
  try {
    const asset = await assetLib.getById(assetId);
    if (asset && asset.uri) {
      const base = process.env.UPLOADS_BASE_PATH || '';
      return asset.uri.startsWith('http') ? asset.uri : base + asset.uri;
    }
  } catch (err) {
    // ignore asset lookup errors
  }
  return null;
};

/**
 * Validates a hex color string
 * @param {string} color
 * @returns {boolean}
 */
export const isValidHexColor = (color) => {
  if (!color || typeof color !== 'string') return false;
  return HEX_COLOR_REGEX.test(color.trim());
};

/**
 * Validates a single branding property value
 * @param {string} key - BRANDING_KEYS value
 * @param {string} value
 * @returns {{ valid: boolean, error?: string }}
 */
export const validateBrandingProperty = (key, value) => {
  if (value == null || value === '') return { valid: true };

  switch (key) {
    case BRANDING_KEYS.LOGO_ASSET_ID: {
      const id = parseInt(value, 10);
      if (isNaN(id) || id < 1) return { valid: false, error: 'logoAssetId must be a positive integer' };
      return { valid: true };
    }
    case BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID: {
      const id = parseInt(value, 10);
      if (isNaN(id) || id < 1) return { valid: false, error: 'brandingImageAssetId must be a positive integer' };
      return { valid: true };
    }
    case BRANDING_KEYS.questionTextColor:
    case BRANDING_KEYS.answerBorderColor:
    case BRANDING_KEYS.answerTextColor:
    case BRANDING_KEYS.answerBackgroundColor:
    case BRANDING_KEYS.hoverAnswerBackgroundColor:
    case BRANDING_KEYS.hoverAnswerTextColor:
      return isValidHexColor(value)
        ? { valid: true }
        : { valid: false, error: `${key} must be a valid hex color` };
    case BRANDING_KEYS.FONT_FAMILY:
      return typeof value === 'string' && value.trim().length > 0
        ? { valid: true }
        : { valid: false, error: 'fontFamily must be a non-empty string' };
    case BRANDING_KEYS.FONT_PROVIDER: {
      const ok = ALLOWED_FONT_PROVIDERS.includes(value);
      return ok
        ? { valid: true }
        : { valid: false, error: `fontProvider must be one of: ${ALLOWED_FONT_PROVIDERS.join(', ')}` };
    }
    case BRANDING_KEYS.SELECTED_BACKGROUND:
      return isValidBackground(value)
        ? { valid: true }
        : {
          valid: false,
          error: 'selectedBackground must be a hex color (#xxx or #xxxxxx) or an image'
        };
    case BRANDING_KEYS.CORNER_STYLE:
      return ['round', 'square'].includes(value)
        ? { valid: true }
        : { valid: false, error: 'cornerStyle must be round or square' };
    case BRANDING_KEYS.CHART_TYPE:
      return ['bar', 'donut', 'column'].includes(value)
        ? { valid: true }
        : { valid: false, error: 'chartType must be bar or donut' };
    case BRANDING_KEYS.DARK_MODE:
    case BRANDING_KEYS.SHOW_AUDIENCE:
      return ['true', 'false'].includes(String(value))
        ? { valid: true }
        : { valid: false, error: `${key} must be true or false` };
    default:
      return { valid: true };
  }
};

/**
 * Resolves user_template for userId + templateId (branded template only) with Template.active.
 * @param {number} userId
 * @param {number} templateId
 * @returns {Promise<{ userTemplateId: number, active: boolean, template: object }|null>}
 */
const getUserTemplateId = async (userId, templateId) => {
  const row = await UserTemplate.findOne({
    where: { userId, templateId },
    attributes: ['id'],
    include: [{
      model: Template,
      where: { isBranded: true },
      required: true,
      attributes: ['active', 'templateId', 'isBranded']
    }]
  });
  if (!row) return null;
  const template = row.templates && row.templates[0];
  return {
    userTemplateId: row.id,
    active: template ? !!template.active : true,
    template
  };
};

/**
 * Gets the user's branding config (one per user, template with isBranded=true)
 * @param {number} userId
 * @returns {Promise<object|null>}
 */
export const getUserBrandingConfig = async (userId) => {
  return getUserBrandingConfigByType(userId, 'play');
};

/**
 * Gets the user's branding config for a branded template type.
 * @param {number} userId
 * @param {string} type - template.type (e.g. play, presentation)
 * @returns {Promise<object|null>}
 */
export const getUserBrandingConfigByType = async (userId, type = 'play') => {
  try {
    const userTemplate = await UserTemplate.findOne({
      where: { userId },
      include: [{
        model: Template,
        where: { isBranded: true, type },
        required: true,
        attributes: ['active']
      }],
      attributes: ['id', 'templateId']
    });
    if (!userTemplate) return null;

    const userTemplateId = userTemplate.id;
    const templateId = userTemplate.templateId;
    const tplRow = userTemplate.templates && userTemplate.templates[0];
    const active = tplRow ? !!tplRow.active : true;
    const props = await UserTemplateProperties.findAll({
      where: { userTemplateId },
      attributes: ['key', 'value'],
      raw: true
    });
    const brandingProps = props.filter(({ key }) => BRANDING_KEY_SET.has(key));
    if (!brandingProps.length) return null;

    const config = { templateId };
    for (const { key, value } of brandingProps) {
      if (key === BRANDING_KEYS.LOGO_ASSET_ID || key === BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID) {
        config[key] = parseInt(value, 10) || null;
      } else {
        config[key] = value;
      }
    }
    if (config.logoAssetId) {
      config.logo = await resolveAssetUri(config.logoAssetId);
    }
    if (config.brandingImageAssetId) {
      config.brandingImage = await resolveAssetUri(config.brandingImageAssetId);
    }
    config.active = active;
    return Object.keys(config).length > 1 ? config : null;
  } catch (err) {
    throw new BallotError({
      id: 'GET_USER_BRANDING_CONFIG_BY_TYPE',
      message: err,
      statusCode: 500
    });
  }
};

/**
 * Gets branding config for Play. Only returns config when user has exactly one Branded template.
 * @param {number} userId
 * @returns {Promise<object|null>} poll_setting-like config or null
 */
export const getBrandingForPlayTemplate = async (userId) => {
  if (!userId) return null;
  try {
    const row = await UserTemplate.findOne({
      where: { userId },
      include: [{
        model: Template,
        where: { isBranded: true, name: 'Branded', active: true },
        required: true,
        attributes: []
      }],
      attributes: ['id', 'templateId']
    });
    if (!row) return null;

    const props = await UserTemplateProperties.findAll({
      where: { userTemplateId: row.id },
      attributes: ['key', 'value'],
      raw: true
    });
    const brandingProps = props.filter(({ key }) => BRANDING_KEY_SET.has(key));
    if (!brandingProps.length) return null;

    const config = {};
    for (const { key, value } of brandingProps) {
      if (key === BRANDING_KEYS.LOGO_ASSET_ID || key === BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID) {
        config[key] = parseInt(value, 10) || null;
      } else {
        config[key] = value;
      }
    }
    let logo = null;
    let brandingImage = null;
    let WEBBannerImageURI = null;
    if (config.logoAssetId) {
      try {
        const asset = await assetLib.getById(config.logoAssetId);
        if (asset && asset.uri) {
          const base = process.env.UPLOADS_BASE_PATH || '';
          logo = asset.uri.startsWith('http')
            ? asset.uri
            : base + asset.uri;
        }
      } catch (err) {
        // ignore asset lookup errors
      }
    }
    if (config.brandingImageAssetId) {
      try {
        const asset = await assetLib.getById(config.brandingImageAssetId);
        if (asset && asset.uri) {
          const base = process.env.UPLOADS_BASE_PATH || '';
          brandingImage = asset.uri.startsWith('http')
            ? asset.uri
            : base + asset.uri;
          }
        } catch (err) {
          // ignore asset lookup errors
        }
    }
    const play = {
      fontId: config.fontFamily || 'Open Sans',
      fontProvider: config.fontProvider || 'google',
      questionTextColor: config.questionTextColor || '#FFFFFF',
      answerBorderColor: config.answerBorderColor || '#ffffff4d',
      answerTextColor: config.answerTextColor || '#FFFFFF',
      answerBackgroundColor: config.answerBackgroundColor || 'transparent',
      logoAssetId: config.logoAssetId || null,
      brandingImageAssetId: config.brandingImageAssetId || null,
      logo,
      brandingImage,
      selectedBackground: config.selectedBackground || null,
      WEBBackgroundURI: config.selectedBackground || null,
      cornerStyle: config.cornerStyle || 'round'
    };
    if (config.hoverAnswerBackgroundColor) {
      play.hoverAnswerBackgroundColor = config.hoverAnswerBackgroundColor;
    }
    if (config.hoverAnswerTextColor) {
      play.hoverAnswerTextColor = config.hoverAnswerTextColor;
    }
    return play;
  } catch (err) { return null; }
};
/**
 * Gets branding config from UserTemplateProperties for a template and user
 * @param {number} templateId
 * @param {number} userId
 * @returns {Promise<object|null>} Branding props + Template.active, or null
 */
export const getTemplateBrandingConfig = async (templateId, userId) => {
  try {
    const ut = await getUserTemplateId(userId, templateId);
    if (!ut) return null;
    const { userTemplateId, active } = ut;

    const props = await UserTemplateProperties.findAll({
      where: { userTemplateId },
      attributes: ['key', 'value'],
      raw: true
    });

    const config = {};
    for (const { key, value } of props) {
      if (BRANDING_KEY_SET.has(key)) {
        if (key === BRANDING_KEYS.LOGO_ASSET_ID || key === BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID) {
          config[key] = parseInt(value, 10) || null;
        } else {
          config[key] = value;
        }
      }
    }

    // BAL-5702 AC1: read-time fallback. A templateId present in TEMPLATE_DEFAULTS may
    // have zero (or partial) properties rows. Fill only the keys not already present
    // — a persisted/customised value always wins over the default.
    const templateDefaults = getTemplateDefaults(templateId);
    if (templateDefaults) {
      for (const [key, value] of Object.entries(templateDefaults)) {
        if (config[key] === undefined) {
          config[key] = value;
        }
      }
    }

    if (!Object.keys(config).length) return null;
    config.active = active;
    return config;
  } catch (err) {
    throw new BallotError({
      id: 'GET_TEMPLATE_BRANDING_CONFIG',
      message: err,
      statusCode: 500
    });
  }
};

/**
 * Creates or updates the current user's branded template (no templateId required in the URL).
 */
export const upsertBrandingTemplateForUser = async ({
  userId,
  logoAssetId,
  brandingImageAssetId,
  questionTextColor,
  answerBorderColor,
  answerTextColor,
  answerBackgroundColor,
  hoverAnswerBackgroundColor,
  hoverAnswerTextColor,
  fontFamily,
  fontProvider,
  selectedBackground,
  cornerStyle,
  chartType,
  darkMode,
  showAudience,
  active
}) => {
  const row = await UserTemplate.findOne({
    where: { userId },
    include: [{
      model: Template,
      where: { isBranded: true },
      required: true,
      attributes: []
    }],
    attributes: ['templateId']
  });
  if (row) {
    return setTemplateBrandingConfig({
      templateId: row.templateId,
      userId,
      logoAssetId,
      brandingImageAssetId,
      questionTextColor,
      answerBorderColor,
      answerTextColor,
      answerBackgroundColor,
      hoverAnswerBackgroundColor,
      hoverAnswerTextColor,
      fontFamily,
      fontProvider,
      selectedBackground,
      cornerStyle,
      chartType,
      darkMode,
      showAudience,
      active
    });
  }
  const fields = [
    logoAssetId,
    brandingImageAssetId,
    questionTextColor,
    answerBorderColor,
    answerTextColor,
    answerBackgroundColor,
    hoverAnswerBackgroundColor,
    hoverAnswerTextColor,
    fontFamily,
    fontProvider,
    selectedBackground,
    cornerStyle,
    chartType,
    darkMode,
    showAudience,
    active
  ];
  const hasAnyField = fields.some((v) => v !== undefined && v !== null && v !== '');
  if (!hasAnyField) {
    throw new BallotError({
      id: 'BRANDING_FIELDS_REQUIRED',
      message: 'At least one branding field is required',
      statusCode: 400
    });
  }
  return createBrandingTemplate({
    userId,
    logoAssetId,
    brandingImageAssetId,
    questionTextColor,
    answerBorderColor,
    answerTextColor,
    answerBackgroundColor,
    hoverAnswerBackgroundColor,
    hoverAnswerTextColor,
    fontFamily,
    fontProvider,
    selectedBackground,
    cornerStyle,
    chartType,
    darkMode,
    showAudience,
    active
  });
};

/**
 * Creates or updates branded template settings for a specific template type.
 * @param {object} params
 * @param {number} params.userId
 * @param {string} params.type - Template.type (play|presentation)
 */
export const upsertBrandingTemplateForUserByType = async ({
  userId,
  type = 'play',
  logoAssetId,
  brandingImageAssetId,
  questionTextColor,
  answerBorderColor,
  answerTextColor,
  answerBackgroundColor,
  hoverAnswerBackgroundColor,
  hoverAnswerTextColor,
  fontFamily,
  fontProvider,
  selectedBackground,
  cornerStyle,
  chartType,
  darkMode,
  showAudience,
  active
}) => {
  const updates = [
    { key: BRANDING_KEYS.LOGO_ASSET_ID, value: logoAssetId },
    { key: BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID, value: brandingImageAssetId },
    { key: BRANDING_KEYS.questionTextColor, value: questionTextColor },
    { key: BRANDING_KEYS.answerBorderColor, value: answerBorderColor },
    { key: BRANDING_KEYS.answerTextColor, value: answerTextColor },
    { key: BRANDING_KEYS.answerBackgroundColor, value: answerBackgroundColor },
    { key: BRANDING_KEYS.hoverAnswerBackgroundColor, value: hoverAnswerBackgroundColor },
    { key: BRANDING_KEYS.hoverAnswerTextColor, value: hoverAnswerTextColor },
    { key: BRANDING_KEYS.FONT_FAMILY, value: fontFamily },
    { key: BRANDING_KEYS.FONT_PROVIDER, value: fontProvider },
    { key: BRANDING_KEYS.SELECTED_BACKGROUND, value: selectedBackground },
    { key: BRANDING_KEYS.CORNER_STYLE, value: cornerStyle },
    { key: BRANDING_KEYS.CHART_TYPE, value: chartType },
    { key: BRANDING_KEYS.DARK_MODE, value: darkMode },
    { key: BRANDING_KEYS.SHOW_AUDIENCE, value: showAudience }
  ].filter(({ value }) => value !== undefined && value !== null && value !== '');

  for (const { key, value } of updates) {
    const { valid, error } = validateBrandingProperty(key, String(value));
    if (!valid) {
      throw new BallotError({ id: 'INVALID_BRANDING_PROPERTY', message: error, statusCode: 400 });
    }
  }

  const row = await UserTemplate.findOne({
    where: { userId },
    include: [{
      model: Template,
      where: { isBranded: true, type },
      required: true,
      attributes: []
    }],
    attributes: ['templateId']
  });

  if (row) {
    return setTemplateBrandingConfig({
      templateId: row.templateId,
      userId,
      logoAssetId,
      brandingImageAssetId,
      questionTextColor,
      answerBorderColor,
      answerTextColor,
      answerBackgroundColor,
      hoverAnswerBackgroundColor,
      hoverAnswerTextColor,
      fontFamily,
      fontProvider,
      selectedBackground,
      cornerStyle,
      chartType,
      darkMode,
      showAudience,
      active
    });
  }

  const rows = await database.query(
    'SELECT COALESCE(MAX(templateId), 0) + 1 AS nextId FROM templates',
    { type: Sequelize.QueryTypes.SELECT }
  );
  const templateId = rows[0].nextId;
  const activeValue = type === 'presentation' ? true : (typeof active === 'boolean' ? active : true);
  const titleByType = {
    play: 'branded',
    presentation: 'brandedPresentation'
  };

  await Template.create({
    templateId,
    title: titleByType[type] || `branded${type}`,
    name: 'Branding Template',
    type,
    class: 'list',
    isBranded: true,
    hidden: false,
    active: activeValue
  });

  const userTemplate = await UserTemplate.create({ userId, templateId });
  const userTemplateId = userTemplate.id;
  for (const { key, value } of updates) {
    await UserTemplateProperties.upsert({
      userTemplateId,
      key,
      value: String(value)
    });
  }
  if (type === 'presentation') {
    const existingUpdateKeys = new Set(updates.map(({ key }) => key));
    const presentationDefaults = [
      { key: BRANDING_KEYS.CHART_TYPE, value: 'bar' },
      { key: BRANDING_KEYS.DARK_MODE, value: 'false' },
      { key: BRANDING_KEYS.SHOW_AUDIENCE, value: 'false' }
    ];
    for (const { key, value } of presentationDefaults) {
      if (existingUpdateKeys.has(key)) continue;
      await UserTemplateProperties.upsert({
        userTemplateId,
        key,
        value
      });
    }
  }

  return getUserBrandingConfigByType(userId, type);
};

/**
 * Creates a new branded template for the user (generates templateId)
 * @param {object} params - branding fields + optional active (Template row)
 * @returns {Promise<{ templateId: number, ...config }>}
 */
export const createBrandingTemplate = async ({
  userId,
  logoAssetId,
  brandingImageAssetId,
  questionTextColor,
  answerBorderColor,
  answerTextColor,
  answerBackgroundColor,
  hoverAnswerBackgroundColor,
  hoverAnswerTextColor,
  fontFamily,
  fontProvider,
  selectedBackground,
  cornerStyle,
  chartType,
  darkMode,
  showAudience,
  active
}) => {
  const updates = [
    { key: BRANDING_KEYS.LOGO_ASSET_ID, value: logoAssetId },
    { key: BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID, value: brandingImageAssetId },
    { key: BRANDING_KEYS.questionTextColor, value: questionTextColor },
    { key: BRANDING_KEYS.answerBorderColor, value: answerBorderColor },
    { key: BRANDING_KEYS.answerTextColor, value: answerTextColor },
    { key: BRANDING_KEYS.answerBackgroundColor, value: answerBackgroundColor },
    { key: BRANDING_KEYS.hoverAnswerBackgroundColor, value: hoverAnswerBackgroundColor },
    { key: BRANDING_KEYS.hoverAnswerTextColor, value: hoverAnswerTextColor },
    { key: BRANDING_KEYS.FONT_FAMILY, value: fontFamily },
    { key: BRANDING_KEYS.FONT_PROVIDER, value: fontProvider },
    { key: BRANDING_KEYS.SELECTED_BACKGROUND, value: selectedBackground },
    { key: BRANDING_KEYS.CORNER_STYLE, value: cornerStyle },
    { key: BRANDING_KEYS.CHART_TYPE, value: chartType },
    { key: BRANDING_KEYS.DARK_MODE, value: darkMode },
    { key: BRANDING_KEYS.SHOW_AUDIENCE, value: showAudience }
  ].filter(({ value }) => value !== undefined && value !== null && value !== '');

  for (const { key, value } of updates) {
    const { valid, error } = validateBrandingProperty(key, String(value));
    if (!valid) {
      throw new BallotError({ id: 'INVALID_BRANDING_PROPERTY', message: error, statusCode: 400 });
    }
  }

  const existing = await UserTemplate.findOne({
    where: { userId },
    include: [{
      model: Template,
      where: { isBranded: true },
      required: true,
      attributes: []
    }]
  });
  if (existing) {
    throw new BallotError({
      id: 'BRANDING_TEMPLATE_ALREADY_EXISTS',
      message: 'User already has a branded template',
      statusCode: 409
    });
  }

  try {
    const rows = await database.query(
      'SELECT COALESCE(MAX(templateId), 0) + 1 AS nextId FROM templates',
      { type: Sequelize.QueryTypes.SELECT }
    );
    const templateId = rows[0].nextId;
    const activeValue = typeof active === 'boolean' ? active : true;
    const templatesToCreate = [
      {
        templateId,
        title: 'branded',
        name: 'Branding Template',
        type: 'play',
        active: activeValue,
        assetId: DEFAULT_BRANDING_TEMPLATE_ASSET_ID
      },
      {
        templateId: templateId + 1,
        title: 'brandedPresentation',
        name: 'Branding Template',
        type: 'presentation',
        active: true
      }
    ];

    for (const templateData of templatesToCreate) {
      await Template.create({
        ...templateData,
        class: 'list',
        isBranded: true,
        hidden: false,
        active: templateData.active
      });

      const userTemplate = await UserTemplate.create({ userId, templateId: templateData.templateId });
      const userTemplateId = userTemplate.id;

      for (const { key, value } of updates) {
        await UserTemplateProperties.upsert({
          userTemplateId,
          key,
          value: String(value)
        });
      }

      if (templateData.type === 'presentation') {
        const existingUpdateKeys = new Set(updates.map(({ key }) => key));
        const presentationDefaults = [
          { key: BRANDING_KEYS.CHART_TYPE, value: 'bar' },
          { key: BRANDING_KEYS.DARK_MODE, value: 'false' },
          { key: BRANDING_KEYS.SHOW_AUDIENCE, value: 'false' }
        ];
        for (const { key, value } of presentationDefaults) {
          if (existingUpdateKeys.has(key)) continue;
          await UserTemplateProperties.upsert({
            userTemplateId,
            key,
            value
          });
        }
      }
    }

    const config = {
      templateId,
      active: activeValue
    };
    for (const { key, value } of updates) {
      if (key === BRANDING_KEYS.LOGO_ASSET_ID || key === BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID) {
        config[key] = parseInt(value, 10) || null;
      } else {
        config[key] = value;
      }
    }
    return config;
  } catch (err) {
    if (err.name === 'BallotError') throw err;
    throw new BallotError({
      id: 'CREATE_BRANDING_TEMPLATE',
      message: err.message || err,
      statusCode: 500
    });
  }
};

/**
 * Sets branding properties for a user-template
 * @param {object} params - templateId, userId, branding fields, optional active
 * @returns {Promise<object>}
 */
export const setTemplateBrandingConfig = async ({
  templateId,
  userId,
  logoAssetId,
  brandingImageAssetId,
  questionTextColor,
  answerBorderColor,
  answerTextColor,
  answerBackgroundColor,
  hoverAnswerBackgroundColor,
  hoverAnswerTextColor,
  fontFamily,
  fontProvider,
  selectedBackground,
  cornerStyle,
  chartType,
  darkMode,
  showAudience,
  active
}) => {
  const userTemplate = await getUserTemplateId(userId, templateId);
  if (!userTemplate) {
    throw new BallotError({
      id: 'USER_TEMPLATE_NOT_FOUND',
      message: 'User does not have access to this template',
      statusCode: 404
    });
  }
  const { userTemplateId, template } = userTemplate;

  const updates = [
    { key: BRANDING_KEYS.LOGO_ASSET_ID, value: logoAssetId },
    { key: BRANDING_KEYS.BRANDING_IMAGE_ASSET_ID, value: brandingImageAssetId },
    { key: BRANDING_KEYS.questionTextColor, value: questionTextColor },
    { key: BRANDING_KEYS.answerBorderColor, value: answerBorderColor },
    { key: BRANDING_KEYS.answerTextColor, value: answerTextColor },
    { key: BRANDING_KEYS.answerBackgroundColor, value: answerBackgroundColor },
    { key: BRANDING_KEYS.hoverAnswerBackgroundColor, value: hoverAnswerBackgroundColor },
    { key: BRANDING_KEYS.hoverAnswerTextColor, value: hoverAnswerTextColor },
    { key: BRANDING_KEYS.FONT_FAMILY, value: fontFamily },
    { key: BRANDING_KEYS.FONT_PROVIDER, value: fontProvider },
    { key: BRANDING_KEYS.SELECTED_BACKGROUND, value: selectedBackground },
    { key: BRANDING_KEYS.CORNER_STYLE, value: cornerStyle },
    { key: BRANDING_KEYS.CHART_TYPE, value: chartType },
    { key: BRANDING_KEYS.DARK_MODE, value: darkMode },
    { key: BRANDING_KEYS.SHOW_AUDIENCE, value: showAudience }
  ].filter(({ value }) => value !== undefined);

  for (const { key, value } of updates) {
    if (value === '' || value == null) continue;
    const { valid, error } = validateBrandingProperty(key, String(value));
    if (!valid) {
      throw new BallotError({ id: 'INVALID_BRANDING_PROPERTY', message: error, statusCode: 400 });
    }
  }

  try {
    for (const { key, value } of updates) {
      await UserTemplateProperties.upsert({
        userTemplateId,
        key,
        value: value == null ? '' : String(value)
      });
    }
    if (typeof active === 'boolean') {
      if (!template) {
        throw new BallotError({
          id: 'TEMPLATE_NOT_BRANDED',
          message: 'Template is not a branded template',
          statusCode: 400
        });
      }
      await template.update({ active });
    }
    return getTemplateBrandingConfig(templateId, userId);
  } catch (err) {
    if (err.name === 'BallotError') throw err;
    throw new BallotError({
      id: 'SET_TEMPLATE_BRANDING_CONFIG',
      message: err,
      statusCode: 500
    });
  }
};

/**
 * Deletes branding template: removes properties, user_template link, and template row
 * @param {number} templateId
 * @param {number} userId
 * @returns {Promise<{ deleted: number }>}
 */
export const deleteTemplateBrandingConfig = async (templateId, userId) => {
  const userTemplate = await getUserTemplateId(userId, templateId);
  if (!userTemplate || !userTemplate.template) {
    throw new BallotError({
      id: 'USER_TEMPLATE_NOT_FOUND',
      message: 'User does not have access to this template',
      statusCode: 404
    });
  }
  const { userTemplateId } = userTemplate;

  try {
    const propsDeleted = await UserTemplateProperties.destroy({
      where: {
        userTemplateId,
        key: { [Op.in]: ALL_KEYS }
      }
    });
    await UserTemplate.destroy({
      where: { id: userTemplateId }
    });
    await Template.destroy({
      where: { templateId }
    });
    return { deleted: propsDeleted };
  } catch (err) {
    throw new BallotError({
      id: 'DELETE_TEMPLATE_BRANDING_CONFIG',
      message: err,
      statusCode: 500
    });
  }
};

export { BRANDING_KEYS };

export default {
  getUserBrandingConfig,
  getUserBrandingConfigByType,
  getBrandingForPlayTemplate,
  getTemplateBrandingConfig,
  upsertBrandingTemplateForUser,
  upsertBrandingTemplateForUserByType,
  createBrandingTemplate,
  setTemplateBrandingConfig,
  deleteTemplateBrandingConfig,
  validateBrandingProperty,
  isValidHexColor,
  BRANDING_KEYS
};
