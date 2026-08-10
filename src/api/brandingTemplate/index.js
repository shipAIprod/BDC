import { param, body } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as brandingLib from '../../lib/branding';
import { getUserIdByLink, getLinkInfo } from '../../controllers/poll/presentation';
import * as pollLib from '../../lib/poll';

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
  body('chartType').optional().isIn(['bar', 'donut', 'column']),
  body('darkMode').optional().isBoolean(),
  body('showAudience').optional().isBoolean(),
  body('active').optional().isBoolean()
];

const requireAuth = (req, res, next) => {
  if (req.user && req.user.id) {
    return next();
  }

  if (req.query && req.query.eId && typeof req.query.eId === 'string') {
    if (req.query.id && !isNaN(Number(req.query.id))) {
      return pollLib.get.pollOwner(Number(req.query.id))
        .then((ownerId) => {
          if (!ownerId) {
            return res.status(401).json({ message: 'Unauthorized' });
          }
          req.user = { id: ownerId };
          return next();
        })
        .catch(() => res.status(401).json({ message: 'Unauthorized' }));
    }

    return getUserIdByLink(req.query.eId, (err, userId) => {
      if (!err && userId) {
        req.user = { id: userId };
        return next();
      }

      const resolveOwnerFromLinkData = async (linkData) => {
        if (!linkData || !linkData.selectedPollId) return null;
        try {
          return await pollLib.get.pollOwner(linkData.selectedPollId);
        } catch (ownerErr) {
          return null;
        }
      };

      // Fallback path for embed links: resolve poll from eId, then poll owner.
      return getLinkInfo({ link: req.query.eId }, async (linkErr, linkData) => {
        let ownerId = null;
        if (!linkErr && linkData && linkData.selectedPollId) {
          ownerId = await resolveOwnerFromLinkData(linkData);
        }

        if (!ownerId) {
          // Some flows store/lookup eId as hash alias. Try both variants.
          await new Promise((resolve) => {
            getLinkInfo({ hash: req.query.eId }, async (hashErr, hashLinkData) => {
              if (!hashErr && hashLinkData && hashLinkData.selectedPollId) {
                ownerId = await resolveOwnerFromLinkData(hashLinkData);
              }
              resolve();
            });
          });
        }

        if (!ownerId) {
          return res.status(401).json({ message: 'Unauthorized' });
        }

        req.user = { id: ownerId };
        return next();
      });
    });
  }

  return res.status(401).json({ message: 'Unauthorized' });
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

const getPresentationBrandingByUserId = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const config = await brandingLib.getUserBrandingConfigByType(userId, 'presentation');
    if (!config) {
      return res.status(404).json({ message: 'Presentation branding config not found for this user' });
    }
    res.json(config);
  } catch (e) {
    next(e);
  }
};

const savePresentationBrandingByUserId = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      // presentation page-settings naming
      fontColor,
      barColor,
      backgroundColor,
      backgroundImage,
      // branding-template naming (optional direct payload)
      logoAssetId,
      brandingImageAssetId,
      questionTextColor,
      answerBackgroundColor,
      chartType,
      darkMode,
      showAudience,
      fontFamily,
      fontProvider,
      selectedBackground
    } = req.body;

    const mappedQuestionTextColor = questionTextColor || fontColor;
    const mappedAnswerBackgroundColor = answerBackgroundColor || barColor;
    const mappedSelectedBackground =
      selectedBackground ||
      backgroundImage ||
      backgroundColor;

    const config = await brandingLib.upsertBrandingTemplateForUserByType({
      userId,
      type: 'presentation',
      logoAssetId,
      brandingImageAssetId,
      questionTextColor: mappedQuestionTextColor,
      answerBackgroundColor: mappedAnswerBackgroundColor,
      chartType,
      darkMode,
      showAudience,
      fontFamily,
      fontProvider: fontProvider || 'google',
      selectedBackground: mappedSelectedBackground
    });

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
      chartType,
      darkMode,
      showAudience,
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
      chartType,
      darkMode,
      showAudience,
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
      chartType,
      darkMode,
      showAudience,
      active
    });
    res.status(201).json(config);
  } catch (e) {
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
      chartType,
      darkMode,
      showAudience,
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
      chartType,
      darkMode,
      showAudience,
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

export const getPresentationByUserId = [
  handleValidationErrors,
  requireAuth,
  getPresentationBrandingByUserId
];

export const savePresentationByUserId = [
  ...createEditBody,
  body('fontColor').optional().isString(),
  body('barColor').optional().isString(),
  body('backgroundColor').optional({ nullable: true }).isString(),
  body('backgroundImage').optional({ nullable: true }).isString(),
  handleValidationErrors,
  requireAuth,
  savePresentationBrandingByUserId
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
