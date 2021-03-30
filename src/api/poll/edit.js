import responseController from '../../controllers/responseLimit';
import * as pollLib from '../../lib/poll';
import * as analyticsLib from '../../lib/analytics';

const editPollInRDS = async (req, res, next) => {
  try {
    const {
      body: {
        pollId,
        type,
        questionId,
        question,
        options,
        deletedOptions
      },
      user: {
        id: userId
      }
    } = req;

    await Promise.all([
      pollLib.update.pollType(pollId, userId, type),
      pollLib.update.pollQuestion(questionId, question),
      pollLib.update.pollSettings(pollId, req.body),
      pollLib.update.updateOptions({
        questionId,
        options,
        deletedOptions,
      })
    ]);

    next();
  } catch (err) {
    next(err);
  }
};

const editPollInDDB = async (req, res, next) => {
  try {
    const {
      user: { id: userId },
      body: {
        pollId,
        sideEffects,
        TW
      }
    } = req;

    const poll = await pollLib.get.byIdAndUserId(pollId, userId);
    const optionsToResetVotes = {
      TW: [],
      FB: ''
    };

    sideEffects && sideEffects.length && sideEffects.forEach((sideEffect) => {
      if (sideEffect === 'TWHashtagsChanged') {
        optionsToResetVotes.TW = TW.optionsToResetVotes;
      } else if (sideEffect === 'FBSelectedPostChanged') {
        optionsToResetVotes.FB = 'all';
      }
    });

    await analyticsLib.edit({
      poll,
      optionsToResetVotes
    });

    await pollLib.create.insertDataIntoDDB({
      poll,
      userData: req.user,
      makePollActive: poll.isActive,
      isNew: false
    });

    res.send({ pollId: req.body.pollId });
  } catch (err) {
    next(err);
  }
};

export const editPoll = [responseController.checkResponseLimit(), editPollInRDS, editPollInDDB];