import { Op } from 'sequelize';

import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import * as analyticsLib from '../../lib/analytics';
import getPoll from '../../controllers/poll/getPoll';
import { getUserIdByLink } from '../../controllers/poll/presentation';
import responseController from '../../controllers/responseLimit';
import resetPollVoters from '../../controllers/poll/DDB/resetPollVoters';
import logger from '../../controllers/aws/logging';
import {UnauthorizedError} from '../../lib/errors/http';
import PollSettings from '../../models/poll_settings';
import stopPoll from '../../controllers/poll/stop';
import clients from '../event/clients';
import hash from 'hash.js';
import * as userLib from '../../lib/users';
import ActivationLock from '../../controllers/poll/activationLock';
import * as webPollLib from '../../lib/webPoll';
import BallotError from '../../lib/errors/BallotError';
import * as pollApi from '../../api/poll';
import * as pollLib from '../../lib/poll';

/**
 * 1. update RDS set is Active to false
 * 2. remove poll data (polls table, active poll ids table) from DDB
 * @param req
 * @param res
 */
export const stop = async (req, res, next) => {
  try {
    const pollId = req.body.pollId || (req.data || {}).pollIdToStop;
    const userId = ((req.data || req).user || {}).id;
    if (!pollId) {
      return next(new BallotError({
        message: 'Missing parameter: poll Id is required.',
        id: 'FAILED_TO_STOP_POLL',
        statusCode: 400
      }));
    }
  
    await pollLib.update.stop(pollId, userId);
    res.send({});
  } catch (err) {
    next(err);
  }
};

export const updatePollPosition = (req, res, next) => {
  const { pollId, oldPosition, newPosition } = req.body;
  if (typeof pollId !== 'number' ||
     typeof oldPosition !== 'number' ||
     typeof newPosition !== 'number') {
    return res.status(400).end();
  }

  update.pollPosition({
    userId: req.user.id,
    pollId,
    oldPosition,
    newPosition
  }, (err) => {
    err && console.log('Failed to update poll position', err);
    res.status(err ? 400 : 200).end();
  });
};

export const stopUsingLink = (req, res) => {
  if (!req.body.pollId || !req.body.hash) {
    return res.status(400).end();
  }
  const pollId = req.body.pollId;
  const link = req.body.hash;

  getUserIdByLink(link, (err, userId) => {
    if (err) {
      return res.status(400).end();
    }
    req.user = {
      id: userId
    };
    return stop(req, res);
  });
};

/**
 * 1. update RDS set is deleted to true
 * 2. remove poll data (poll table, active poll ids table) from DDB
 * @param req
 * @param res
 */
export const remove = (req, res, next) => {
  const pollId = +req.query.pollId;
  const userId = req.user.id;

  update.updateByKeyValues(pollId, userId, ['isDeleted', 'isActive'], [true, false],
    () => {
      removePollDDB({
        pollId,
        isDeletion: true,
        userId
      }, async (err) => {
        if (err) {
          return res.status(400).json({ error: 'Failed to remove'});
        }
        webPollLib.stopPoll(pollId).then(() => {
          update.pollPositionsOnPollDeletion(pollId, req.user.id, (err) => {
            if (err) {
              return res.status(400).end({ error: 'Failed to re-order polls'});
            }
            res.send();
          });
        }).catch((err) => {
          next(err);
        });
      });
    }, (error) => res.status(400).json({ error}));
};

/**
 * 1. check if no other active poll exist
 * 2. update RDS set is Active to true
 * 3. get whole poll by id and insert the poll data into DDB
 * @param req
 * @param res
 */
const activate = async (req, res, next) => {
  let lock = null;
  let canActivate = false;
  try {
    const {
      body: { pollId },
      user: { id: userId }
    } = req;

    lock = await ActivationLock.set(userId);
    
    const poll = await pollLib.get.byIdAndUserId(pollId, userId);

    if (!poll) {
      throw new BallotError({
        id: 'ACTIVATE_POLL',
        message: 'Poll doesn\'t exist',
        statusCode: 404
      });
    }

    if (poll.isActive) return next();

    if (req.user.planId !== 8) {
      canActivate = true;
    }

    if (!canActivate && poll.poll_setting.smsEnabled) {
      canActivate = false;
    } else {
      canActivate = true;
    }

    if (!canActivate) {
      lock.unlock();
      throw new BallotError({
        id: 'ACTIVATE_POLL',
        message: 'Poll can\'t be activated',
        statusCode: 400
      });
    }

    const activePoll = await pollLib.get.active(userId);
    if (!activePoll) {
      await pollLib.update.activate(poll, req.user);

      req.returnData = {
        stoppedPollId: null,
      };
      return next();
    }

    await pollLib.update.updateByKeyValues(poll.id, userId, ['isActive'], [false]);
    await pollLib.update.pollSettingByPollId(poll.id, { scheduled: false });
    await removePollDDB({
      pollId: poll.id,
      isDeletion: false,
      userId
    });
    await webPollLib.stopPoll(poll.id);
    await pollLib.update.activate(poll, req.user);

    req.returnData = {
      stoppedPollId: null,
    };
    return next();
  } catch (err) {
    lock && lock.unlock();
    next(err);
  }
};

export const activateWeb = (req, res) => {
  if (!req.body.pollId || typeof req.body.enable === 'undefined') {
    return res.status(400).end();
  }
  PollSettings.update({
    WEBVotingEnabled: !!req.body.enable
  }, {
    where: {
      pollId: req.body.pollId,
      WEBTemplateName: {[Op.ne]: null}
    }
  }).then((data) => {
    clients.broadcast('/poll', req.body.pollId, 'change', {
      delta: true,
      set: {
        poll_setting: {
          WEBVotingEnabled: !!req.body.enable
        }
      }
    });
    res.send();
  }).catch((err) => {
    return res.status(400).json({error: 'Failed to activate web voting'});
  });
};

const getActivationLink = (req, res, next) => {
  if (!req.body.pollId || !req.body.hash) {
    return res.status(400).end();
  }
  const link = req.body.hash;

  getUserIdByLink(link, (err, userId) => {
    if (err) {
      return res.status(400).end();
    }
    req.user = {
      id: userId
    };
    next();
  });
};

const resetPoll = async (poll, sequenceHolder) => {
  const data = await analyticsLib.getResults(poll.id);
  data.reason = 'Results snapshot before poll reset';
  const log = await logger.put({
    message: JSON.stringify(data),
    category: 'poll-resets',
    sequenceToken: (sequenceHolder || {}).sequenceToken
  });
  sequenceHolder.sequenceToken = log.nextSequenceToken;
  await analyticsLib.edit({
    poll,
    optionsToResetVotes: 'all'
  });

  resetPollVoters(poll.id, (err) => err);
};

export const reset = (req, res, next) => {
  const { pollId } = req.body;
  if (!pollId) {
    return res.status(400).end();
  }
  getPoll.getPollByPollIdAndUserId(pollId, req.user.id, async (poll) => {
    try {
      await resetPoll(poll, {});
      res.send({ poll });
    } catch (error) {
      error.status = 400;
      next(error);
    }
  }, (error) => {
    error.status = 400;
    next(error);
  });
};

// TODO: Move this off the API servers
export const resetAll = async (req, res) => {
  try {
    res.status(200).end();
    const polls = await getPoll.getAllPollsByUserId(req.user.id);
    const sequenceHolder = {};
    for (const poll of polls) {
      await resetPoll(poll, sequenceHolder);
    }
  } catch (e) {
    console.log('Failed to get user polls', e);
  }
};

export const isScheduledPollAuthTokenValid = async (req, res, next) => {
  const {
    token
  } = req.body;

  const authToken = hash.sha256().update(token).digest('hex');
  authToken === process.env.CRON_AUTH_TOKEN_HASH ? next() : res.status(401).end();
};

export const returnActivationResult = (req, res) => {
  const returnData = req.returnData || {};
  return res.send(returnData);
};

export const checkSocketRoom = async (req, res, next) => {
  try {
    const { roomName, resourceType } = req.body;
    const rooms = await clients.getRooms(resourceType);
    if (rooms.indexOf(roomName) === -1) {
      return next(new UnauthorizedError('Socket room is not found'));
    } else {
      userLib.getUserByAccountName(roomName, (error, user) => {
        if (error) {
          return next(new UnauthorizedError('User not found'));
        }
        req.user = user;
        next();
      });
    }
  } catch (err) {
    next(err);
  }
};

export const allowedToUpdate = async (req, res, next) => {
  try {
    const {
      body: {
        pollId
      },
      user: {
        id: userId
      }
    } = req;
    const poll = await getPoll.getPollByPollIdAndUserIdAsync(userId, pollId);
    if (poll) {
      next();
    } else {
      throw new Error('Not allowed to update');
    }
  } catch (err) {
    next(err);
  }
};

export const setProperty = async (req, res, next) => {
  try {
    const allowedProperties = [
      'feedbackUpvotingEnabled',
      'feedbackModerationEnabled',
      'profanityFilterEnabled',
      'anonymousVoting'
    ];
    const {
      propertyName,
      value,
      pollId
    } = req.body;
    if (allowedProperties.indexOf(propertyName) === -1) {
      return res.sendStatus(400);
    }
    await update.setProperty({
      propertyName,
      value,
      pollId
    });
    res.send();
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export const activatePoll = [responseController.checkResponseLimit(), activate];
export const activateUsingLink = [getActivationLink, activate, returnActivationResult];
export const start = [activate, returnActivationResult];
