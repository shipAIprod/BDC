import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import insertAnalytics from '../../controllers/poll/DDB/editAnalytics';
import createFBPoll from '../../controllers/facebook/createPoll';
import getPoll from '../../controllers/poll/getPoll';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
// import errorCodes from '../../errorHandlers/createPoll';
import * as webPollLib from '../../lib/webPoll';
import BallotError from '../../lib/errors/BallotError';
import track from '../../lib/providers/tracking';
import responseController from '../../controllers/responseLimit';
import * as pollLib from '../../lib/poll';

export const prepareData = (req, res, next) => {
  req.userId = req.user.id;
  // res.errorHandler = (errorCode) => {
  //   console.log('errorHandler', errorCode);
  //   return res.status(errorCodes[errorCode].status).json({ error: errorCodes[errorCode].message});
  // };
  next();
};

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

export const gatherDemoWebPollData = (req, res, next) => {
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

const checkIfActivePollExist = async (req, res, next) => {
  try {
    if (!req.body.isActive) return next();

    const poll = await pollLib.get.active(req.userId);
  
    if (!poll) return next();
  
    await pollLib.update.updateByKeyValues(poll.id, req.userId, ['isActive'], [false]);
    await pollLib.update.pollSettingByPollId(poll.id, { scheduled: false });
    await removePollDDB({
      pollId: poll.id,
      isDeletion: false,
      userId: req.userId
    });
  
    req.data = req.data || {};
    req.data.pollIdToStop = +poll.id;
    next();
  } catch (err) {
    next(err);
  }
};

const createPollInMedias = async (req, res, next) => {
  const ERROR_ID = 'CREATE_POLL_IN_MEDIAS';
  try {
    if (!req.body.sources || !Object.keys(req.body.sources).length) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'no_source_selected',
        statusCode: 400
      });
    }

    if (req.body.sources.FB && req.body.FB.type === 'hashtag') {
      await createFBPoll(req.userId, req.body);
    }
    next();
  } catch (err) {
    next(err);
  }
};

const insertIntoRDS = async (req, res, next) => {
  await pollLib.update.pollPositions(req.userId);

  const pollId = await pollLib.create.poll(req.userId, req.body);
  req.body.pollId = pollId;

  const questionId = await pollLib.create.pollQuestion(req.body);
  req.body.questionId = questionId;

  await pollLib.create.bulkInsertOptions(req.body);


  if (
    typeof req.body.WEB !== 'undefined'
    && typeof req.body.WEB.correctOptionId !== 'undefined'
    && req.body.WEB.correctOptionId
  ) {
    updateCorrectOptionId(req.body, (err) => {
      if (err) {
        return next(err);
      }
      insertPollSettings(req, res, next);
    });
  } else {
    insertPollSettings(req, res, next);
  }
};

export const insertPollSettings = async (req, res, next) => {
  try {
    await pollLib.create.pollSettings(req.body);
    next();
  } catch (err) {
    next(err);
  }
};

function updateCorrectOptionId (data, clb) {
  getPoll.getPollOptionsByQuestionId(data.questionId, (err, options) => {
    if (err) {
      return clb(err);
    }
    let setOptionId = false;
    data.WEB.correctOptionId = data.WEB.correctOptionId.trim();
    options.forEach((option) => {
      if (!setOptionId && option.optionText === data.WEB.correctOptionId) {
        data.WEB.correctOptionId = option.id;
        setOptionId = true;
      }
    });
    clb(null);
  });
}

export const insertIntoDDB = async (req, res, next) => {
  try {
    const {
      userId,
      body: {
        demoPoll,
        pollId
      }
    } = req;
  
    const poll = await pollLib.get.byIdAndUserId(pollId, userId);
    const options = {
      poll,
      optionsToResetVotes: 'all'
    };
  
    if (demoPoll) {
      options.seedVotes = {
        WEB: () => Math.round(Math.random() * 99) + 1
      };
    }
  
    await insertAnalytics(options);
    await insertDataIntoDDB({
      poll,
      userData: req.user,
      makePollActive: !!req.body.isActive,
      isNew: true
    });
  
    next();
  } catch (err) {
    next(err);
  }
};

export const successHandler = async (req, res, next) => {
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
    res.send({ pollId });
  } catch (e) {
    next(e);
  }
};

export const isQuestionMissing = async (req, res, next) => {
  try {
    const { body: { question }, user } = req;
    const poll = await pollLib.get.byPollByQuestionAndUserId(question, user.id);
    if (poll) {
      throw new BallotError({
        id: 'QUESTION_EXISTS',
        message: 'Poll Exists',
        statusCode: 400
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

export const createPoll = [
  prepareData,
  responseController.checkResponseLimit(), // fix this
  checkIfActivePollExist,
  stopWebPoll,
  createPollInMedias,
  insertIntoRDS,
  insertIntoDDB,
  successHandler
];
