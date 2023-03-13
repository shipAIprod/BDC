import { isUUID } from 'validator';
import BallotError from '../../lib/errors/BallotError';
import * as whitelistPollGroupsLib from '../../lib/whitelist/pollGroups';
import * as whitelistPollsLib from '../../lib/whitelist/polls';

export const getByPollGroup = async (req, res, next) => {
  try {
    const {
      params: {
        id: pollGroupId
      }
    } = req;
    if (!isUUID(pollGroupId)) {
      throw new BallotError({
        message: 'Invalid pollGroup id',
        id: 'GET_WHITELIST',
        statusCode: 400
      });
    }
    res.send(await whitelistPollGroupsLib.getByPollGroup({
      pollGroupId
    }));
    next();
  } catch (e) {
    next(e);
  }
};

export const getByPoll = async (req, res, next) => {
  try {
    const {
      params: {
        id: pollId
      }
    } = req;
    if (!pollId) {
      throw new BallotError({
        message: 'Invalid poll_id',
        id: 'GET_WHITELIST',
        statusCode: 400
      });
    }
    res.send(await whitelistPollsLib.getByPoll({
      pollId
    }));
    next();
  } catch (e) {
    next(e);
  }
};
export const saveByPollGroup = async (req, res, next) => {
  try {
    const {
      params: {
        id: pollGroupId
      },      
      body: {
        whitelist
      }
    } = req;
    const data = {
      pollGroupId,
      whitelist
    };
    await whitelistPollGroupsLib.save(data);
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const saveByPoll = async (req, res, next) => {
  try {
    const {
      params: {
        id: pollId
      },      
      body: {
        whitelist
      }
    } = req;
    const data = {
      pollId,
      whitelist
    };
    await whitelistPollsLib.save(data);
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const sendLinkByPollGroup = async (req, res, next) => {
  try {
    const {
      body: {
        id: pollGroupId,
        accountName
      }
    } = req;
    await whitelistPollGroupsLib.sendLink({ pollGroupId, accountName });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const sendLinkByPoll = async (req, res, next) => {
  try {
    const {
      body: {
        id: pollId,
        accountName
      }
    } = req;
    await whitelistPollsLib.sendLink({ pollId, accountName });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};
