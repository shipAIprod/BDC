import { Op } from 'sequelize';
import Sequelize from 'sequelize';
import database from '../database.js';
import UserTemplate from '../../models/user_template.js';
import Template from '../../models/template.js';
import UserTemplateProperties from '../../models/user_template_properties.js';
import * as assetLib from '../assets/index';
import BallotError from '../errors/BallotError.js';
import { BRANDING_KEYS, ALL_KEYS } from './keys.js';

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
const ALLOWED_FONT_PROVIDERS = ['google', 'system', 'custom'];

const isValidBackground = (value) =>
  isValidHexColor(value) || typeof value === 'string';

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
    case BRANDING_KEYS.PRIMARY_COLOR:
    case BRANDING_KEYS.SECONDARY_COLOR:
    case BRANDING_KEYS.TERTIARY_COLOR:
      return isValidHexColor(value) ? { valid: true } : { valid: false, error: `${key} must be a valid hex color` };
    case BRANDING_KEYS.FONT_FAMILY:
      return typeof value === 'string' && value.trim().length > 0 ? { valid: true } : { valid: false, error: 'fontFamily must be a non-empty string' };
    case BRANDING_KEYS.FONT_PROVIDER:
      return ALLOWED_FONT_PROVIDERS.includes(value) ? { valid: true } : { valid: false, error: `fontProvider must be one of: ${ALLOWED_FONT_PROVIDERS.join(', ')}` };
    case BRANDING_KEYS.SELECTED_BACKGROUND:
      return isValidBackground(value) ? { valid: true } : { valid: false, error: 'selectedBackground must be a hex color (#xxx or #xxxxxx) or an image' };
    case BRANDING_KEYS.CORNER_STYLE:
      return ['round', 'square'].includes(value) ? { valid: true } : { valid: false, error: 'cornerStyle must be round or square' };
    default:
      return { valid: true };
  }
};

/**
 * Gets userTemplateId for userId + templateId
 * @param {number} userId
 * @param {number} templateId
 * @returns {Promise<number|null>}
 */
const getUserTemplateId = async (userId, templateId) => {
  const row = await UserTemplate.findOne({
    where: { userId, templateId },
    attributes: ['id'],
    raw: true
  });
  return row ? row.id : null;
};

/**
 * Gets the user's branding config (one per user, template with isBranded=true)
 * @param {number} userId
 * @returns {Promise<{ templateId: number, ...config }|null>} { templateId, logoAssetId, primaryColor, ... } or null
 */
export const getUserBrandingConfig = async (userId) => {
  try {
    const userTemplate = await UserTemplate.findOne({
      where: { userId },
      include: [{
        model: Template,
        where: { isBranded: true },
        required: true,
        attributes: []
      }],
      attributes: ['id', 'templateId']
    });
    if (!userTemplate) return null;

    const userTemplateId = userTemplate.id;
    const templateId = userTemplate.templateId;
    const props = await UserTemplateProperties.findAll({
      where: { userTemplateId },
      attributes: ['key', 'value'],
      raw: true
    });
    const brandingProps = props.filter(({ key }) => Object.values(BRANDING_KEYS).includes(key));
    if (!brandingProps.length) return null;

    const config = { templateId };
    for (const { key, value } of brandingProps) {
      if (key === BRANDING_KEYS.LOGO_ASSET_ID) {
        config[key] = parseInt(value, 10) || null;
      } else {
        config[key] = value;
      }
    }
    return Object.keys(config).length > 1 ? config : null;
  } catch (err) {
    throw new BallotError({
      id: 'GET_USER_BRANDING_CONFIG',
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
        where: { isBranded: true, name: 'Branded' },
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
    const brandingProps = props.filter(({ key }) => Object.values(BRANDING_KEYS).includes(key));
    if (!brandingProps.length) return null;

    const config = {};
    for (const { key, value } of brandingProps) {
      if (key === BRANDING_KEYS.LOGO_ASSET_ID) {
        config[key] = parseInt(value, 10) || null;
      } else {
        config[key] = value;
      }
    }
    let selectedHeaderImage = null;
    let WEBHeaderImageURI = null;
    if (config.logoAssetId) {
      try {
        const asset = await assetLib.getById(config.logoAssetId);
        if (asset && asset.uri) {
          const base = process.env.UPLOADS_BASE_PATH || '';
          selectedHeaderImage = asset.uri.startsWith('http')
            ? asset.uri
            : base + asset.uri;
          WEBHeaderImageURI = selectedHeaderImage;
        }
      } catch (err) {
        // ignore asset lookup errors
      }
    }
    return {
      fontId: config.fontFamily || 'Open Sans',
      fontProvider: config.fontProvider || 'google',
      questionTextColor: config.primaryColor || '#FFFFFF',
      answerBackgroundColor: config.secondaryColor || '#ffffff4d',
      answerTextColor: config.tertiaryColor || '#FFFFFF',
      logoAssetId: config.logoAssetId || null,
      selectedHeaderImage: selectedHeaderImage,
      WEBHeaderImageURI: WEBHeaderImageURI,
      selectedBackground: config.selectedBackground || null,
      WEBBackgroundURI: config.selectedBackground || null,
      cornerStyle: config.cornerStyle || 'round'
    };
  } catch (err) {
    return null;
  }
};

/**
 * Gets branding config from UserTemplateProperties for a template and user
 * @param {number} templateId
 * @param {number} userId
 * @returns {Promise<object|null>} { logoAssetId, primaryColor, secondaryColor, tertiaryColor, fontFamily, fontProvider } or null
 */
export const getTemplateBrandingConfig = async (templateId, userId) => {
  try {
    const userTemplateId = await getUserTemplateId(userId, templateId);
    if (!userTemplateId) return null;

    const props = await UserTemplateProperties.findAll({
      where: { userTemplateId },
      attributes: ['key', 'value'],
      raw: true
    });

    if (!props.length) return null;

    const config = {};
    for (const { key, value } of props) {
      if (Object.values(BRANDING_KEYS).includes(key)) {
        if (key === BRANDING_KEYS.LOGO_ASSET_ID) {
          config[key] = parseInt(value, 10) || null;
        } else {
          config[key] = value;
        }
      }
    }
    return Object.keys(config).length ? config : null;
  } catch (err) {
    throw new BallotError({
      id: 'GET_TEMPLATE_BRANDING_CONFIG',
      message: err,
      statusCode: 500
    });
  }
};

/**
 * Creates a new branded template for the user (generates templateId)
 * @param {object} params - { userId, logoAssetId?, primaryColor?, secondaryColor?, tertiaryColor?, fontFamily?, fontProvider? }
 * @returns {Promise<{ templateId: number, ...config }>}
 */
export const createBrandingTemplate = async ({
  userId,
  logoAssetId,
  primaryColor,
  secondaryColor,
  tertiaryColor,
  fontFamily,
  fontProvider,
  selectedBackground,
  cornerStyle
}) => {
  const updates = [
    { key: BRANDING_KEYS.LOGO_ASSET_ID, value: logoAssetId },
    { key: BRANDING_KEYS.PRIMARY_COLOR, value: primaryColor },
    { key: BRANDING_KEYS.SECONDARY_COLOR, value: secondaryColor },
    { key: BRANDING_KEYS.TERTIARY_COLOR, value: tertiaryColor },
    { key: BRANDING_KEYS.FONT_FAMILY, value: fontFamily },
    { key: BRANDING_KEYS.FONT_PROVIDER, value: fontProvider },
    { key: BRANDING_KEYS.SELECTED_BACKGROUND, value: selectedBackground },
    { key: BRANDING_KEYS.CORNER_STYLE, value: cornerStyle }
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

    await Template.create({
      templateId,
      title: 'branded',
      name: 'Branded',
      type: 'play',
      class: 'list',
      isBranded: true,
      hidden: false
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

    const config = { templateId };
    for (const { key, value } of updates) {
      if (key === BRANDING_KEYS.LOGO_ASSET_ID) {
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
 * @param {object} params - { templateId, userId, logoAssetId?, primaryColor?, secondaryColor?, tertiaryColor?, fontFamily?, fontProvider? }
 * @returns {Promise<object>}
 */
export const setTemplateBrandingConfig = async ({
  templateId,
  userId,
  logoAssetId,
  primaryColor,
  secondaryColor,
  tertiaryColor,
  fontFamily,
  fontProvider,
  selectedBackground,
  cornerStyle
}) => {
  const userTemplateId = await getUserTemplateId(userId, templateId);
  if (!userTemplateId) {
    throw new BallotError({
      id: 'USER_TEMPLATE_NOT_FOUND',
      message: 'User does not have access to this template',
      statusCode: 404
    });
  }

  const updates = [
    { key: BRANDING_KEYS.LOGO_ASSET_ID, value: logoAssetId },
    { key: BRANDING_KEYS.PRIMARY_COLOR, value: primaryColor },
    { key: BRANDING_KEYS.SECONDARY_COLOR, value: secondaryColor },
    { key: BRANDING_KEYS.TERTIARY_COLOR, value: tertiaryColor },
    { key: BRANDING_KEYS.FONT_FAMILY, value: fontFamily },
    { key: BRANDING_KEYS.FONT_PROVIDER, value: fontProvider },
    { key: BRANDING_KEYS.SELECTED_BACKGROUND, value: selectedBackground },
    { key: BRANDING_KEYS.CORNER_STYLE, value: cornerStyle }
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
  const userTemplateId = await getUserTemplateId(userId, templateId);
  if (!userTemplateId) {
    throw new BallotError({
      id: 'USER_TEMPLATE_NOT_FOUND',
      message: 'User does not have access to this template',
      statusCode: 404
    });
  }

  const template = await Template.findOne({
    where: { templateId, isBranded: true }
  });
  if (!template) {
    throw new BallotError({
      id: 'TEMPLATE_NOT_BRANDED',
      message: 'Template is not a branded template',
      statusCode: 400
    });
  }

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
  getBrandingForPlayTemplate,
  getTemplateBrandingConfig,
  createBrandingTemplate,
  setTemplateBrandingConfig,
  deleteTemplateBrandingConfig,
  validateBrandingProperty,
  isValidHexColor,
  BRANDING_KEYS
};
