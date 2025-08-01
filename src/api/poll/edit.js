import * as pollLib from '../../lib/poll';
import * as analyticsLib from '../../lib/analytics';
import * as responseLimitApi from '../responseLimit';
import BallotError from '../../lib/errors/BallotError';
import { insertWebPollIntoDDB } from '../../lib/poll/DB/insertPollIntoDDB';
import { notifyClients } from '../../lib/poll/DB/removePoll';
import clients from '../event/clients';
import * as userLib from '../../lib/users';

const editPollInRDS = async (req, res, next) => {
  try {
    const {
      body: {
        pollId,
        type,
        questionId,
        question,
        description,
        options,
        deletedOptions,
        label,
        whitelistId,
      },
      user: { id: userId },
    } = req;

    await Promise.all([
      pollLib.update.pollType(pollId, userId, type),
      pollLib.update.pollLabel(pollId, userId, label),
      pollLib.update.pollWhitelistId(pollId, userId, whitelistId),
      pollLib.update.pollQuestion(questionId, question, description),
      pollLib.update.updateOptions({
        questionId,
        options,
        deletedOptions,
      }),
    ]);

    if (req.body.WEB) {
      await pollLib.update.correctOptionId(req.body);
    }
    await pollLib.update.pollSettings(pollId, req.body, userId);

    next();
  } catch (err) {
    next(err);
  }
};

const editPollInDDB = async (req, res, next) => {
  try {
    const {
      oldPoll,
      user: { id: userId },
      body: { pollId, sideEffects, TW },
    } = req;

    const poll = await pollLib.get.byIdAndUserId(pollId, userId);
    console.log('🚀 ~ editPollInDDB ~ poll:', poll);
    await insertWebPollIntoDDB({
      poll,
      userData: { id: userId },
      makePollActive: false,
    });
    const optionsToResetVotes = {
      TW: [],
      FB: '',
    };

    sideEffects &&
      sideEffects.length &&
      sideEffects.forEach((sideEffect) => {
        if (sideEffect === 'TWHashtagsChanged') {
          optionsToResetVotes.TW = TW.optionsToResetVotes;
        } else if (sideEffect === 'FBSelectedPostChanged') {
          optionsToResetVotes.FB = 'all';
        }
      });

    await analyticsLib.edit({
      poll,
      optionsToResetVotes,
    });
    const user = await userLib.getOne(userId);
    const accountName = user.accountName;

    if (accountName) {
      await clients.broadcast('/poll', accountName, 'newActive', poll);
    }

    await clients.broadcast('/poll', poll.id, 'change', {
      delta: false,
      set: poll,
    });
    res.send({ pollId: req.body.pollId });
  } catch (err) {
    next(err);
  }
};

const attachOldPollStateToRequest = async (req, res, next) => {
  try {
    const {
      body: { pollId },
      user: { id: userId },
    } = req;
    req.oldPoll = await pollLib.get.byIdAndUserId(pollId, userId);
    next();
  } catch (err) {
    next(err);
  }
};

/** @type {import('express').RequestHandler} */
const validateSource = async (req, res, next) => {
  try {
    const { sources } = req.body;
    const isSourceSelected =
      sources && Object.keys(sources).filter((key) => sources[key]).length;

    if (!isSourceSelected) {
      throw new BallotError({
        id: 'INVALID_SOURCE',
        message: 'no_source_selected',
        statusCode: 400,
      });
    }

    next();
  } catch (err) {
    next(err);
  }
};

export const editPoll = [
  responseLimitApi.checkResponseLimit,
  validateSource,
  attachOldPollStateToRequest,
  editPollInRDS,
  editPollInDDB,
];
