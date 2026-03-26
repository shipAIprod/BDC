import { query as checkQuery, param as checkParam } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';

import { TIMING_INTENTS, TIMING_INTENT_KEYS } from './constants/timingIntents';
import { CATEGORIES, CATEGORY_KEYS } from './constants/categories';
import { TEMPLATES } from './constants/templates';

// Static per build; bump on redeploy when meta changes.
export const ENGAGEMENT_TEMPLATES_VERSION = '2026-03-25';
const POLL_TYPE_KEYS = Array.from(
  new Set((TEMPLATES || []).map((t) => t && t.pollType).filter(Boolean))
);
const ENGAGEMENT_TYPE_KEYS = Array.from(
  new Set((TEMPLATES || []).map((t) => t && t.engagementType).filter(Boolean))
);

const buildCategoryCounts = () => {
  const countsByCategory = {};

  // Initialize with zeros for stable shape.
  CATEGORIES.forEach((c) => {
    const timingCounts = {};
    TIMING_INTENT_KEYS.forEach((k) => {
      timingCounts[k] = 0;
    });
    countsByCategory[c.key] = {
      total: 0,
      countsByTimingIntent: timingCounts
    };
  });

  (TEMPLATES || []).forEach((t) => {
    if (!t || !t.category || !countsByCategory[t.category]) return;

    countsByCategory[t.category].total += 1;

    const intents = Array.isArray(t.timingIntents) ? t.timingIntents : [];
    intents.forEach((intentKey) => {
      if (countsByCategory[t.category].countsByTimingIntent[intentKey] === undefined) return;
      countsByCategory[t.category].countsByTimingIntent[intentKey] += 1;
    });
  });

  return countsByCategory;
};

const toListView = (t) => ({
  id: t.id,
  version: t.version,
  category: t.category,
  name: t.name,
  question: t.question,
  questionCount: Array.isArray(t.questions) ? t.questions.length : 0,
  pollType: t.pollType,
  engagementType: t.engagementType,
  responseType: t.responseType
});

export const getMeta = async (req, res, next) => {
  try {
    const countsByCategory = buildCategoryCounts();
    const categoriesWithCounts = (CATEGORIES || []).map((c) => ({
      ...c,
      total: (countsByCategory[c.key] || {}).total || 0,
      countsByTimingIntent: (countsByCategory[c.key] || {}).countsByTimingIntent || {}
    }));

    res.send({
      version: ENGAGEMENT_TEMPLATES_VERSION,
      timingIntents: TIMING_INTENTS,
      categories: categoriesWithCounts
    });
  } catch (e) {
    next(e);
  }
};

export const getList = [
  checkQuery('timingIntent')
    .optional()
    .isIn(TIMING_INTENT_KEYS),
  checkQuery('category')
    .optional()
    .isIn(CATEGORY_KEYS),
  checkQuery('search')
    .optional()
    .isString(),
  checkQuery('pollType')
    .optional()
    .isIn(POLL_TYPE_KEYS),
  checkQuery('engagementType')
    .optional()
    .isIn(ENGAGEMENT_TYPE_KEYS),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const timingIntent = req.query.timingIntent;
      const category = req.query.category;
      const search = req.query.search;
      const pollType = req.query.pollType;
      const engagementType = req.query.engagementType;

      const searchLower = typeof search === 'string' ? search.toLowerCase().trim() : '';

      const results = TEMPLATES
        .filter((t) => {
          if (!timingIntent) return true;
          return Array.isArray(t.timingIntents) && t.timingIntents.indexOf(timingIntent) !== -1;
        })
        .filter((t) => (!category ? true : t.category === category))
        .filter((t) => (!pollType ? true : t.pollType === pollType))
        .filter((t) => (!engagementType ? true : t.engagementType === engagementType))
        .filter((t) => {
          if (!searchLower) return true;
          const name = t.name ? t.name.toString().toLowerCase() : '';
          return name.indexOf(searchLower) !== -1;
        })
        .map(toListView);

      res.send({ data: results });
    } catch (e) {
      next(e);
    }
  }
];

export const getOne = [
  checkParam('id').exists().isString(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const id = req.params.id;
      const template = TEMPLATES.find((t) => t.id === id);
      if (!template) {
        throw new BallotError({
          message: 'template not found',
          id: 'ENGAGEMENT_TEMPLATE_NOT_FOUND',
          statusCode: 404,
          skipSentry: true
        });
      }
      res.send(template);
    } catch (e) {
      next(e);
    }
  }
];

