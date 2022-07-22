import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import { isUUID } from 'validator';
import BallotError from '../../lib/errors/BallotError';
import * as pollGroupLib from '../../lib/pollGroup';
import * as userInfoLib from '../../lib/userInfo';

// @todo: Move these to SLS, especially findByLabel

export const attachToRequest = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      },
      params: {
        id: pollGroupId
      }
    } = req;
    if (!isUUID(pollGroupId)) {
      throw new BallotError({
        message: 'Invalid pollGroup id',
        id: 'GET_ONE_POLL_GROUP',
        statusCode: 400
      });
    }
    req.data = req.data || {};
    req.data.pollGroup = await pollGroupLib.getOneByUserId({
      userId,
      pollGroupId
    });
    if (!req.data.pollGroup) {
      throw new BallotError({
        message: 'Unavailable',
        id: 'GET_ONE_POLL_GROUP',
        statusCode: 403
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};

export const getAll = [
  checkQuery('pageNumber').isInt({ min: 1 }),
  checkQuery('limit').isInt({ min: 10, max: 50 }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: {
          id: userId
        },
        query: {
          pageNumber,
          limit
        }
      } = req;
      res.send(await pollGroupLib.getAll({
        userId,
        pageNumber,
        limit
      }));
    } catch (e) {
      next(e);
    }
  }
];

export const getOne = async (req, res, next) => {
  try {
    const {
      data: {
        pollGroup
      }
    } = req;
    
    res.send(pollGroup);
  } catch (e) {
    next(e);
  }
};

export const findByLabel = [
  checkQuery('label').isString().notEmpty(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        user: {
          id: userId
        },
        query: {
          label
        }
      } = req;
      
      res.json(
        await pollGroupLib.findByLabel({
          userId,
          label
        })
      );
    } catch (e) {
      next(e);
    }
  }
];

export const create = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      },
      body: {
        badgeImage,
        label,
        pollIds,
        groupResults,
        groupArticles,
        timingContext
      }
    } = req;
    let {
      numPollGroups = 0
    } = await userInfoLib.get(userId);
    const pollGroup = await pollGroupLib.create({
      userId,
      badgeImage,
      label,
      pollIds,
      groupResults,
      groupArticles,
      timingContext
    });
    await userInfoLib.update({
      userId,
      numPollGroups: ++numPollGroups
    });
    res.json(pollGroup);
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    const {
      params: {
        id: pollGroupId
      },
      body: {
        badgeImage,
        label,
        pollIds,
        groupResults,
        groupArticles,
        timingContext
      }
    } = req;
    await pollGroupLib.update({
      pollGroupId,
      badgeImage,
      label,
      pollIds,
      groupResults,
      groupArticles,
      timingContext
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const remove = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      },
      params: {
        id: pollGroupId
      }
    } = req;
    let {
      numPollGroups = 0
    } = await userInfoLib.get(userId);
    await pollGroupLib.remove({
      userId,
      pollGroupId
    });
    await userInfoLib.update({
      userId,
      numPollGroups: --numPollGroups
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};
