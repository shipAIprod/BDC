import { param, body } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as brandingLib from '../../lib/branding';

const templateIdParam = param('templateId')
  .isInt({ min: 1 })
  .toInt()
  .withMessage('templateId must be a positive integer');

const createEditBody = [
  body('logoAssetId').optional({ nullable: true }).isInt({ min: 1 }),
  body('brandingImageAssetId').optional({ nullable: true }).isInt({ min: 1 }),
  body('questionTextColor').optional().isString(),
  body('answerBorderColor').optional().isString(),
  body('answerTextColor').optional().isString(),
  body('answerBackgroundColor').optional().isString(),
  body('hoverAnswerBackgroundColor').optional().isString(),
  body('hoverAnswerTextColor').optional().isString(),
  body('fontFamily').optional().isString(),
  body('fontProvider').optional().isString(),
  body('selectedBackground').optional({ nullable: true }).isString(),
  body('cornerStyle').optional().isIn(['round', 'square']),
  body('active').optional().isBoolean()
];

const requireAuth = (req, res, next) => {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
};

const getBrandingByUserId = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const config = await brandingLib.getUserBrandingConfig(userId);
    if (!config) {
      return res.status(404).json({ message: 'Branding config not found for this user' });
    }
    res.json(config);
  } catch (e) {
    next(e);
  }
};

const getBrandingConfig = async (req, res, next) => {
  try {
    const { templateId } = req.params;
    const userId = req.user.id;
    const config = await brandingLib.getTemplateBrandingConfig(templateId, userId);
    if (!config) {
      return res.status(404).json({ message: 'Branding config not found for this template' });
    }
    res.json(config);
  } catch (e) {
    next(e);
  }
};

const createBrandingConfig = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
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
      active
    } = req.body;
    const hasAnyField = [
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
      active
    ].some((v) => v !== undefined && v !== null && v !== '');
    if (!hasAnyField) {
      return res.status(400).json({ message: 'At least one branding field is required' });
    }
    const config = await brandingLib.createBrandingTemplate({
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
      active
    });
    res.status(201).json(config);
  } catch (e) {
    console.error('[brandingTemplate create]', e);
    next(e);
  }
};

const editBrandingConfig = async (req, res, next) => {
  try {
    const { templateId } = req.params;
    const userId = req.user.id;
    const {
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
      active
    } = req.body;
    const config = await brandingLib.setTemplateBrandingConfig({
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
      active
    });
    res.json(config);
  } catch (e) {
    next(e);
  }
};

const removeBrandingConfig = async (req, res, next) => {
  try {
    const { templateId } = req.params;
    const userId = req.user.id;
    const { deleted } = await brandingLib.deleteTemplateBrandingConfig(templateId, userId);
    res.json({ deleted, message: 'Branding config removed' });
  } catch (e) {
    next(e);
  }
};

export const getByUserId = [
  handleValidationErrors,
  requireAuth,
  getBrandingByUserId
];

export const get = [
  templateIdParam,
  handleValidationErrors,
  requireAuth,
  getBrandingConfig
];

export const create = [
  ...createEditBody,
  handleValidationErrors,
  requireAuth,
  createBrandingConfig
];

export const edit = [
  templateIdParam,
  ...createEditBody,
  handleValidationErrors,
  requireAuth,
  editBrandingConfig
];

export const remove = [
  templateIdParam,
  handleValidationErrors,
  requireAuth,
  removeBrandingConfig
];
