import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import insertAnalytics from '../../controllers/poll/DDB/editAnalytics';
import getPoll from '../../controllers/poll/getPoll';
import { getUserIdByLink } from '../../controllers/poll/presentation';
import responseController from '../../controllers/responseLimit';
import resetPollVoters from '../../controllers/poll/DDB/resetPollVoters';
import logger from '../../controllers/aws/logging';
import {UnauthorizedError} from '../../lib/errors/http';
import PollSettings from '../../models/poll_settings';
import stopPoll from '../../controllers/poll/stop';
import VotePercentages from '../../api/poll/votePercentages';
import clients from '../event/clients';
import hash from 'hash.js';
import * as userLib from '../../lib/users';
import ActivationLock from '../../controllers/poll/activationLock';
import * as webPollLib from '../../lib/webPoll';
import * as pollSettingsLib from '../../lib/pollSettings';
import BallotError from '../../lib/errors/BallotError';
const { Op } = require('sequelize');

/**
 * 1. update RDS set is Active to false
 * 2. remove poll data (polls table, active poll ids table) from DDB
 * @param req
 * @param res
 */
const stop = async (req, res, next) => {
  try {
    if (!req.body.pollId) {
      throw new BallotError({
        message: 'Missing parameter: poll Id is required',
        id: 'POLL_STOP',
        statusCode: 400
      });
    }
    await stopPoll(req.body.pollId, req.user.id);
    res.send({});
  } catch (e) {
    next(e);
  }
};

const updatePollPosition = (req, res) => {
  const { pollId, oldPosition, newPosition } = req.body;
  if(typeof pollId !== 'number' ||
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

const stopUsingLink = (req, res) => {
  if(!req.body.pollId || !req.body.hash) {
    return res.status(400).end();
  }
  const pollId = req.body.pollId;
  const link = req.body.hash;

  getUserIdByLink(link, (err, userId) => {
    if(err) {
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

const remove = async (req, res, next) => {
  try {
    const pollId = +req.query.pollId;
    const userId = req.user.id;
    await update.updateByKeyValuesAsync(pollId, userId, ['isDeleted', 'isActive'], [true, false]);
    // @todo replace this function with async one
    removePollDDB({
      pollId,
      isDeletion: true,
      userId
    }, async (e) => {
      if (e) {
        throw new BallotError({
          message: e,
          id: 'REMOVE_POLL',
          statusCode: 400
        });
      }
      await webPollLib.stopPoll(pollId);
      // @todo replace this function with async one
      update.pollPositionsOnPollDeletion(pollId, req.user.id, (e) => {
        if (e) {
          throw new BallotError({
            message: e,
            id: 'POLL_POSITION_ON_POLL_DELETION',
            statusCode: 400
          });
        }
        res.send();
      });
    });
  } catch (e) {
    next(e);
  }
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
  try {
    const pollId = req.body.pollId;
    const userId = req.user.id;
    let currentPoll;
    lock = await ActivationLock.set(userId);
    const canBeActivated = (callback) => {
      getPoll.getPollByPollIdAndUserId(req.body.pollId, userId, (poll) => {
        if (!poll) {
          return callback(false, 'poll doesn\'t exist');
        }
        currentPoll = poll;
        if (currentPoll.isActive) return next();
        if (req.user.planId !== 8) {
          return callback(true);
        }
        if (currentPoll.poll_setting.smsEnabled) {
          return callback(false, 'This poll is SMS Enabled, and you have a Web Only account. Please upgrade to re-activate this poll.');
        }
        callback(true);
      }, () => callback(false, 'Failed to activate'));
    };
    const doActivate = async (stoppedPollId) => {
      await update.updateByKeyValuesAsync(pollId, userId, ['isActive'], [true]);
      await insertDataIntoDDB({
        poll: currentPoll,
        userData: req.user,
        makePollActive: true,
        isNew: false
      }, (e) => {
        lock.unlock();
        if (e) {
          throw new BallotError({
            message: e,
            id: 'POLL_ACTIVATION',
            statusCode: 400
          });
        }
        req.returnData = {
          stoppedPollId
        };
        next();
      });
    };
    canBeActivated(async (activationAllowed, errorMessage) => {
      if (!activationAllowed) {
        throw new BallotError({
          message: errorMessage,
          id: 'POLL_ACTIVATION',
          statusCode: 400
        });
      }
      const poll = await getPoll.getActiveAsync(userId);
      if (poll) {
        await update.updateByKeyValuesAsync(poll.id, userId, ['isActive'], [false]);
        await pollSettingsLib.updateByPollId({
          pollId: poll.id,
          data: { scheduled: false }
        });
        removePollDDB({
          pollId: poll.id,
          isDeletion: false,
          userId
        }, async (err) => {
          if (err) {
            throw new BallotError({
              message: 'Failed to activate',
              id: 'POLL_ACTIVATION',
              statusCode: 400
            });
          }
          await webPollLib.stopPoll(poll.id);
          await doActivate(poll.id);
        });
      } else {
        await doActivate();
      }
    });
  } catch (e) {
    lock && lock.unlock();
    if (e.message === 'Activation is in progress') {
      res.status(400).json({ error: e.message });
    } else {
      next(e);
    }
  }
};

const activateWeb = (req, res) => {
  if(!req.body.pollId || typeof req.body.enable === 'undefined') {
    return res.status(400).end();
  }
  PollSettings.update({
    WEBVotingEnabled: !!req.body.enable
  }, {
    where: {
      pollId: req.body.pollId,
      WEBTemplateName: {[Op.ne]: null}
    }
  }).then(data => {
    clients.broadcast('/poll', req.body.pollId, 'change', {
      delta: true,
      set: {
        poll_setting: {
          WEBVotingEnabled: !!req.body.enable
        }
      }
    });
    res.send();
  }).catch(err => {
    return res.status(400).json({error: 'Failed to activate web voting'});
  });
};

const getActivationLink = (req, res, next) => {
  if (!req.body.pollId || !req.body.hash) {
    return res.status(400).end();
  }
  const link = req.body.hash;

  getUserIdByLink(link, (err, userId) => {
    if(err) {
      return res.status(400).end();
    }
    req.user = {
      id: userId
    };
    next();
  });
};

const resetPoll = async (poll, sequenceHolder) => {
  const data = await VotePercentages.getResultsAsync(poll.id);
  data.reason = 'Results snapshot before poll reset';
  const log = await logger.put({
    message: JSON.stringify(data),
    category: 'poll-resets',
    sequenceToken: (sequenceHolder || {}).sequenceToken
  });
  sequenceHolder.sequenceToken = log.nextSequenceToken;
  return new Promise((resolve, reject) => {
    insertAnalytics(poll, 'all', (err) => {
      if (err) return reject(err);
      resetPollVoters(poll.id, (err) => err);
      resolve(null);
    });
  });
};

const reset = (req, res, next) => {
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
const resetAll = async (req, res) => {
  try {
    res.status(200).end();
    const polls = await getPoll.getAllPollsByUserId(req.user.id);
    const wait = (t) => new Promise((y, n) => setTimeout(() => y(), t));
    const sequenceHolder = {};
    for (const poll of polls) {
      await resetPoll(poll, sequenceHolder);
    }
  } catch(e) {
    console.log('Failed to get user polls', e);
  }
};

const isScheduledPollAuthTokenValid = async (req, res, next) => {
  const {
    token
  } = req.body;

  const authToken = hash.sha256().update(token).digest('hex');
  authToken === process.env.CRON_AUTH_TOKEN_HASH ? next() : res.status(401).end();
};

function returnActivationResult(req, res) {
  const returnData = req.returnData || {};
  return res.send(returnData);
}

const checkSocketRoom = async (req, res, next) => {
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
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

const allowedToUpdate = async (req, res, next) => {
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
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

const setProperty = async (req, res, next) => {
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

export default {
  stop,
  position: updatePollPosition,
  stopUsingLink,
  remove,
  activate: function() {
    return [responseController.checkResponseLimit(), activate];
  },
  activateUsingLink: function() {
    return [getActivationLink, activate, returnActivationResult];
  },
  start: function() {
    return [activate, returnActivationResult];
  },
  reset,
  resetAll,
  isScheduledPollAuthTokenValid,
  activateWeb,
  returnActivationResult,
  checkSocketRoom,
  allowedToUpdate,
  setProperty
};
