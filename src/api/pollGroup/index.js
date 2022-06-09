import { isUUID } from 'validator';
import BallotError from '../../lib/errors/BallotError';
import * as lib from '../../lib/pollGroup';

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
    req.data.pollGroup = await lib.getOneByUserId({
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

export const getAll = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    res.send(await lib.getAll(userId));
  } catch (e) {
    next(e);
  }
};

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
    res.json(await lib.create({
      userId,
      badgeImage,
      label,
      pollIds,
      groupResults,
      groupArticles,
      timingContext
    }));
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
    await lib.update({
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
    await lib.remove({
      userId,
      pollGroupId
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};
