import { query as checkQuery, param as checkParam } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';

import { TIMING_INTENTS, TIMING_INTENT_KEYS } from './constants/timingIntents';
import { CATEGORIES, CATEGORY_KEYS } from './constants/categories';
import { TEMPLATES } from './constants/templates';

// Static per build; bump on redeploy when meta changes.
export const ENGAGEMENT_TEMPLATES_VERSION = '2026-02-02';

const toListView = (t) => ({
  id: t.id,
  version: t.version,
  category: t.category,
  name: t.name,
  question: t.question,
  pollType: t.pollType,
  engagementType: t.engagementType,
  responseType: t.responseType
});

export const getMeta = async (req, res, next) => {
  try {
    res.send({
      version: ENGAGEMENT_TEMPLATES_VERSION,
      timingIntents: TIMING_INTENTS,
      categories: CATEGORIES
    });
  } catch (e) {
    next(e);
  }
};

export const getList = [
  checkQuery('timingIntent')
    .exists()
    .isIn(TIMING_INTENT_KEYS),
  checkQuery('category')
    .optional()
    .isIn(CATEGORY_KEYS),
  checkQuery('search')
    .optional()
    .isString(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const timingIntent = req.query.timingIntent;
      const category = req.query.category;
      const search = req.query.search;

      const searchLower = typeof search === 'string' ? search.toLowerCase().trim() : '';

      const results = TEMPLATES
        .filter((t) => Array.isArray(t.timingIntents) && t.timingIntents.indexOf(timingIntent) !== -1)
        .filter((t) => (!category ? true : t.category === category))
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

