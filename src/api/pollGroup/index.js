import { query as checkQuery } from 'express-validator';
import handleValidationErrors from '../../lib/handleValidationErrors';
import { isUUID } from 'validator';
import BallotError from '../../lib/errors/BallotError';
import * as pollGroupLib from '../../lib/pollGroup';
import * as userInfoLib from '../../lib/userInfo';
import * as pollLib from '../../lib/poll';
import clients from '../../api/event/clients';

import * as qr from './qr-code';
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
        brandingName,
        brandingImage,
        brandingLink,
        logo,
        pollIds,
        groupResults,
        groupArticles,
        timingContext,
        showCongrats,
        engagementTemplateId,
        engagementTypeId,
        whitelistId,
        gameLogo,
        leaderboardEnabled = false,
        scoring = 'none',
        authenticationMethods,
        optInText,
        isOptInEnabled
      }
    } = req;
    let {
      numPollGroups = 0
    } = await userInfoLib.get(userId);
    const pollGroupId = await pollGroupLib.create({
      userId,
      badgeImage,
      label,
      brandingName,
      brandingImage,
      brandingLink,
      logo,
      pollIds,
      groupResults,
      groupArticles,
      timingContext,
      showCongrats,
      engagementTemplateId,
      engagementTypeId,
      whitelistId,
      gameLogo,
      leaderboardEnabled,
      scoring,
      authenticationMethods,
      optInText,
      isOptInEnabled
    });
    await userInfoLib.update({
      userId,
      numPollGroups: ++numPollGroups
    });
    res.json(pollGroupId);
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    const {
      data: {
        pollGroup: {
          pollGroupId
        }
      },
      body: {
        badgeImage,
        label,
        brandingName = '',
        brandingImage = '',
        brandingLink = '',
        logo = '',
        pollIds,
        groupResults,
        groupArticles,
        timingContext,
        showCongrats,
        engagementTemplateId,
        engagementTypeId,
        whitelistId,
        gameLogo,
        leaderboardEnabled = false,
        scoring = 'none',
        authenticationMethods,
        optInText,
        isOptInEnabled
      }
    } = req;
    const pollGroup = {
      pollGroupId,
      badgeImage,
      label,
      brandingName,
      brandingImage,
      brandingLink,
      logo,
      pollIds,
      groupResults,
      groupArticles,
      timingContext,
      showCongrats,
      engagementTemplateId,
      engagementTypeId,
      whitelistId,
      gameLogo,
      leaderboardEnabled,
      scoring,
      authenticationMethods,
      optInText,
      isOptInEnabled
    };
    await pollGroupLib.update(pollGroup);
    clients.broadcast('/pollGroup', pollGroupId, 'change', {
      delta: false,
      set: pollGroup
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

const removePollGroupPoll = async ({ userId, pollId }) => {
  try {
    await pollLib.update.updateByKeyValues(pollId, userId, ['isDeleted', 'isActive'], [true, false]);
    await pollLib.remove.removePollDDB({
      pollId,
      isDeletion: true,
      userId
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_POLL_GROUP_POLL',
      statusCode: 500
    });
  }
};

export const remove = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      },
      data: {
        pollGroup: {
          pollGroupId,
          pollIds
        }
      }
    } = req;
    let {
      numPollGroups = 0
    } = await userInfoLib.get(userId);
    await pollGroupLib.remove({
      userId,
      pollGroupId
    });

    await Promise.all(pollIds.map((pollId) =>
      removePollGroupPoll({
        userId,
        pollId
      })
    ));

    await userInfoLib.update({
      userId,
      numPollGroups: --numPollGroups
    });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export {
  qr
};