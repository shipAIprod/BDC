import createPoll from '../../controllers/poll/create';
import PollSettings from '../../models/poll_settings';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import insertAnalytics from '../../controllers/poll/DDB/editAnalytics';
import createFBPoll from '../../controllers/facebook/createPoll';
import getPoll from '../../controllers/poll/getPoll';
import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import errorCodes from '../../errorHandlers/createPoll';
import * as webPollLib from '../../lib/webPoll';
import BallotError from '../../lib/errors/BallotError';
import track from '../../lib/providers/tracking';

function prepareData (req, res, next) {
  req.userId = req.user.id;
  res.errorHandler = (errorCode) => {
    console.log('errorHandler', errorCode);
    return res.status(errorCodes[errorCode].status).json({ error: errorCodes[errorCode].message});
  };
  next();
}

const stopWebPoll = async (req, res, next) => {
  try {
    const {
      pollIdToStop: pollId
    } = req.data || {};
    if (!pollId) {
      return next();
    }
    await webPollLib.stopPoll(pollId);
    next();
  } catch (e) {
    next(e);
  }
};

const gatherDemoWebPollData = (req, res, next) => {
  req.body = {
    ...req.body,
    demoPoll: true,
    WEB: {
      callToActionSelectedBackground: 'none',
      callToActionText: '',
      correctAnswerText: null,
      correctOptionId: null,
      correctOptionPoints: null,
      fontId: 'Roboto',
      fontProvider: '',
      includeNextPollLink: false,
      includeStoryLink: false,
      isHorizontal: false,
      nextLinkButtonTitle: null,
      nextPollId: null,
      nextType: 'none',
      onPollClosing: 'tuned',
      resultPageText: 'Results',
      resultsEnabled: true,
      selectedBackground: 'none',
      selectedTemplate: 'nextGen',
      showCorrectOption: false,
      stayTunedBackground: 'none',
      stayTunedTemplate: 'spectrum',
      storyLinkImage: null,
      storyLinkText: null,
      storyLinkURL: null,
      widgetVoting: true
    },
    anonymousVoting: false,
    isActive: true,
    keywordsEnabled: false,
    options: [
      {
        text: 'Multi-Choice',
        optionImage: '833dac145f0b4e02ce591504981a34b8',
        nextLink: '',
        nextLinkType: ''
      },
      {
        text: 'Open Ended',
        optionImage: 'ba26dfc8fc95b4f4cc5e24bdf145b362',
        nextLink: '',
        nextLinkType: ''
      },
      {
        text: 'Word Cloud',
        optionImage: 'd4074419d855c69fa1197adbe629a203',
        nextLink: '',
        nextLinkType: ''
      }
    ],
    profanityFilterEnabled: false,
    question: 'Sample Question: What\'s your favorite type of poll?',
    scheduled: false,
    scheduledStart: null,
    scheduledStop: null,
    sideEffects: [],
    sources: {
      WEB: true
    },
    textReply: 'Thank you for your vote. Powered by swiftpolling.com',
    type: 'poll',
    voteLimit: 1,
    voteLimitPeriod: 'year'
  };
  next();
};

const checkIfActivePollExist = (req, res, next) => {
  if (!req.body.isActive) {
    next();
    return;
  }
  getPoll.getActive(req.userId, poll => {
    if (poll) {
      update.updateByKeyValues(poll.id, req.userId, ['isActive'], [false], () => {
        PollSettings.update({scheduled: false}, {where: {pollId: poll.id}})
        .then(data => {
          removePollDDB({
            pollId: poll.id,
            isDeletion: false,
            userId: req.userId
          }, (err) => {
            if (err) {
              return next(new BallotError({
                message: 'ddb_poll_not_removed',
                id: 'CHECK_IF_ACTIVE_POLL_EXIST',
                statusCode: 400
              }));
            }
            req.data = req.data || {};
            req.data.pollIdToStop = +poll.id;
            next();
          });
        })
        .catch(err => {
          console.log('error when updating poll settings', err);
          return next(new BallotError({
            message: 'poll_settings_not_updated',
            id: 'CHECK_IF_ACTIVE_POLL_EXIST',
            statusCode: 400
          }));
        });
      }, (error) => {
        console.log('error when deactivating previous poll', error);
        return next(new BallotError({
          message: 'prev_poll_not_deactivated',
          id: 'CHECK_IF_ACTIVE_POLL_EXIST',
          statusCode: 400
        }));
      });
    } else {
      next();
    }
  });
};

function createPollInMedias (req, res, next) {
  if (!req.body.sources || !Object.keys(req.body.sources).length) {
    return res.errorHandler('no_source_selected');
  }
  if (req.body.sources.FB && req.body.FB.type === 'hashtag') {
    createFBPoll(req.userId, req.body, err => {
      if (err) {
        console.log('error in create fb poll', err);
        return res.errorHandler('fb_poll_not_created');
      }
      next();
    });
    return;
  }
  next();
}

function insertIntoRDS (req, res, next) {
  update.pollPositionsOnPollCreation(req.userId, (err) => {
    if (err) {
      return res.errorHandler('RDS_poll_not_inserted');
    }
    createPoll.insertPoll(req.userId, req.body, (err, pollId) => {
      if (err) {
        return res.errorHandler('RDS_poll_not_inserted');
      }
      req.body.pollId = pollId;
      createPoll.insertPollQuestion(req.body, (err, questionId) => {
        if (err) {
          return res.errorHandler('RDS_question_not_inserted');
        }
        req.body.questionId = questionId;
        createPoll.bulkInsertOptions(req.body, (err) => {
          if (err) {
            return res.errorHandler('RDS_options_not_inserted');
          }
          if (typeof req.body.WEB !== 'undefined' &&
             typeof req.body.WEB.correctOptionId !== 'undefined' &&
             req.body.WEB.correctOptionId) {
            updateCorrectOptionId(req.body, (err) => {
              if (err) {
                return res.errorHandler('RDS_correct_option_update');
              }
              insertPollSettings(req, res, next);
            });
          } else {
            insertPollSettings(req, res, next);
          }
        });
      });
    });
  });
}

function insertPollSettings (req, res, next) {
  createPoll.insertPollSettings(req.body, (err) => {
    if (err) {
      console.log('Failed insertPollSettings', err);
    }
    next();
  });
}

function updateCorrectOptionId (data, clb) {
  getPoll.getPollOptionsByQuestionId(data.questionId, (err, options) => {
    if (err) {
      return clb(err);
    }
    let setOptionId = false;
    data.WEB.correctOptionId = data.WEB.correctOptionId.trim();
    options.forEach(option => {
      if (!setOptionId && option.optionText === data.WEB.correctOptionId) {
        data.WEB.correctOptionId = option.id;
        setOptionId = true;
      }
    });
    clb(null);
  });
}

function insertIntoDDB (req, res, next) {
  const {
    body: {
      demoPoll
    }
  } = req;
  getPoll.getPollByPollIdAndUserId(req.body.pollId, req.userId, (poll) => {
    const options = {
      poll,
      optionsToResetVotes: 'all'
    };
    if (demoPoll) {
      options.seedVotes = {
        WEB: () => Math.round(Math.random() * 99) + 1
      };
    }
    insertAnalytics(options, (err) => {
      if (err) {
        return res.errorHandler('DDB_error');
      }

      insertDataIntoDDB({
        poll,
        userData: req.user,
        makePollActive: !!req.body.isActive,
        isNew: true
      }, (err) => {
        if (err) {
          console.log('insertDataIntoDDB', err);
          return res.errorHandler('DDB_error');
        }
        next();
      });
    });
  }, (err) => {
    // Failed to get poll
    console.log('insertIntoDDB', err);
    req.body.pollId = null;
    next();
  });
}

const successHandler =  async (req, res, next) => {
  try {
    const {
      user: {
        email
      },
      body: {
        pollId,
        question,
        options,
        type,
        sources
      }
    } = req;
    const mediums = [];
    for (const name in sources) {
      mediums.push(name);
    }
    await track({
      event_type: 'pollCreate',
      user_id: email,
      event_properties: {
        pollId,
        question,
        numOptions: options.length,
        type,
        mediums
      }
    });
    return res.send({
      pollId
    });
  } catch (e) {
    next(e);
  }
};

const isQuestionMissing = async (req, res, next) => {
  try {
    const { body: { question }, user } = req;
    const poll = await getPoll.getPollByQuestionAndUserId(question, user.id);
    if (poll) throw new Error('Poll Exists');
    next();
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

export default {
  insertIntoDDB,
  prepareData,
  successHandler,
  gatherDemoWebPollData,
  createPoll: function() {
    return [checkIfActivePollExist, stopWebPoll, createPollInMedias, insertIntoRDS, insertIntoDDB];
  },
  isQuestionMissing
};
