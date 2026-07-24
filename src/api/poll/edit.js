import * as pollLib from '../../lib/poll';
import * as analyticsLib from '../../lib/analytics';
import * as responseLimitApi from '../responseLimit';
import BallotError from '../../lib/errors/BallotError';
import { insertWebPollIntoDDB, syncOptionPoints } from '../../lib/poll/DB/insertPollIntoDDB';
import WebPoll from '../../models/web_poll';
import { notifyClients } from '../../lib/poll/DB/removePoll';
import clients from '../event/clients';
import * as userLib from '../../lib/users';
import * as userInfoDDBLib from '../../lib/userInfo';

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
        brandingName,
        brandingImage,
        brandingLink,
        logo,
        position,
        engagementTemplateId,
        randomize,
        correctOrder,
        restrictedValidationEnabled,
        restrictedValidationCount,
      },
      user: { id: userId },
    } = req;

    const updates = [
      pollLib.update.pollType(pollId, userId, type),
      pollLib.update.pollLabel(pollId, userId, label),
      pollLib.update.pollWhitelistId(pollId, userId, whitelistId),
      pollLib.update.pollQuestion(questionId, question, description),
      pollLib.update.pollPositionByValue(pollId, userId, position),
      pollLib.update.updateOptions({
        questionId,
        options,
        deletedOptions,
      }),
    ];
    if (engagementTemplateId !== undefined) {
      updates.push(pollLib.update.pollTemplateOrigin(pollId, userId, engagementTemplateId));
    }
    await Promise.all(updates);
    if (brandingName !== undefined || brandingImage !== undefined || brandingLink !== undefined || logo !== undefined) {
      await pollLib.update.pollBranding(pollId, userId, { brandingName, brandingImage, brandingLink, logo });
    }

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
    await insertWebPollIntoDDB({
      poll,
      userData: { id: userId },
      makePollActive: false,
    });

    const ps = poll.poll_setting || {};
    if (ps.WEBVotingEnabled && ps.WEBCorrectOptionId != null) {
      await syncOptionPoints(poll);
    }

    await WebPoll.update(
      {
        correctOptionId: ps.WEBCorrectOptionId || null,
        correctOptionPoints: ps.WEBCorrectOptionPoints != null ? ps.WEBCorrectOptionPoints : null,
        timeLimit: ps.WEBTimeLimit != null ? ps.WEBTimeLimit : -1,
        showCorrectOption: ps.WEBShowCorrectOption != null
          ? ps.WEBShowCorrectOption
          : !!ps.correctOrder,
      },
      { where: { pollId: +pollId } }
    );

    const currentActivePoll = await pollLib.get.active(userId);
    if (currentActivePoll && currentActivePoll.id === poll.id) {
      await userInfoDDBLib.setLastActiveTemplate({
        userId: userId,
        pollId: poll.id,
        templateName: (poll.poll_setting || {}).WEBTemplateName || 'nextGen',
      });
    }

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
