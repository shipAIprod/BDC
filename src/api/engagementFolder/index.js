import { body as checkBody, query as checkQuery } from 'express-validator';
import { isUUID } from 'validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import * as engagementFolderLib from '../../lib/engagementFolder';
import * as engagementFolderDuplicate from '../../lib/engagementFolder/duplicate';

const engagementValidation = [
  checkBody('engagements').optional().isArray(),
  checkBody('engagements.*.type').optional().isIn(['poll', 'pollgroup']),
  checkBody('engagements.*.id').optional(),
  handleValidationErrors,
];

export const getAll = [
  checkQuery('pageNumber').optional().isInt({ min: 1 }),
  checkQuery('limit').optional().isInt({ min: 1, max: 100 }),
  checkQuery('order').optional().isIn(['asc', 'des']),
  checkQuery('search').optional().isString(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: { id: userId },
        query: {
          pageNumber = 1,
          limit = 50,
          order = 'des',
          search = '',
        },
      } = req;

      res.send(await engagementFolderLib.getAll({
        userId,
        pageNumber,
        limit,
        order,
        search,
      }));
    } catch (e) {
      next(e);
    }
  },
];

export const create = [
  checkBody('label').isString().trim().notEmpty(),
  checkBody('imageUrl').optional({ nullable: true }).isString(),
  ...engagementValidation,
  async (req, res, next) => {
    try {
      const {
        user: { id: userId },
        body: { label, imageUrl, engagements = [] },
      } = req;

      const folder = await engagementFolderLib.create({
        userId,
        label: label.trim(),
        imageUrl: imageUrl || null,
        engagements,
      });

      res.status(201).send(folder);
    } catch (e) {
      next(e);
    }
  },
];

export const attachToRequest = async (req, res, next) => {
  try {
    const {
      user: { id: userId },
      params: { id: folderId },
    } = req;

    if (!isUUID(folderId)) {
      throw new BallotError({
        message: 'Invalid folder id',
        id: 'GET_ONE_ENGAGEMENT_FOLDER',
        statusCode: 400,
      });
    }

    const folder = await engagementFolderLib.getOne({ userId, folderId });
    if (!folder) {
      throw new BallotError({
        message: 'Folder not found',
        id: 'GET_ONE_ENGAGEMENT_FOLDER',
        statusCode: 404,
      });
    }

    req.data = req.data || {};
    req.data.engagementFolder = folder;
    next();
  } catch (e) {
    next(e);
  }
};

export const getOne = async (req, res, next) => {
  try {
    res.send(req.data.engagementFolder);
  } catch (e) {
    next(e);
  }
};

export const update = [
  checkBody('label').optional().isString().trim().notEmpty(),
  checkBody('imageUrl').optional({ nullable: true }),
  ...engagementValidation,
  async (req, res, next) => {
    try {
      const {
        user: { id: userId },
        params: { id: folderId },
        body: { label, imageUrl, engagements },
      } = req;

      const folder = await engagementFolderLib.update({
        userId,
        folderId,
        label,
        imageUrl,
        engagements,
      });

      res.send(folder);
    } catch (e) {
      next(e);
    }
  },
];

export const remove = async (req, res, next) => {
  try {
    const {
      user: { id: userId },
      params: { id: folderId },
      query: { deleteEngagements = 'false' },
    } = req;

    const shouldDeleteEngagements = deleteEngagements === true
      || deleteEngagements === 'true'
      || deleteEngagements === '1';

    const result = await engagementFolderLib.remove({
      userId,
      folderId,
      deleteEngagements: shouldDeleteEngagements,
    });

    res.status(200).send(result);
  } catch (e) {
    next(e);
  }
};

export const duplicate = async (req, res, next) => {
  try {
    const {
      user: { id: userId },
      params: { id: folderId },
    } = req;

    const folder = await engagementFolderDuplicate.duplicate({ userId, folderId });
    res.status(201).send(folder);
  } catch (e) {
    next(e);
  }
};

export const moveEngagement = [
  checkBody('type').isIn(['poll', 'pollgroup']),
  checkBody('id').exists(),
  checkBody('folderId').optional({ nullable: true }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: { id: userId },
        body: { type, id, folderId = null },
      } = req;

      if (folderId !== null && folderId !== undefined && folderId !== '' && !isUUID(String(folderId))) {
        throw new BallotError({
          message: 'Invalid folder id',
          id: 'MOVE_ENGAGEMENT',
          statusCode: 400,
        });
      }

      const result = await engagementFolderLib.moveEngagement({
        userId,
        type,
        id,
        folderId: folderId || null,
      });

      res.send(result);
    } catch (e) {
      next(e);
    }
  },
];
