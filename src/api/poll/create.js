import createFBPoll from '../../controllers/facebook/createPoll';
import BallotError from '../../lib/errors/BallotError';
import track from '../../lib/providers/tracking';
import * as responseLimitApi from '../responseLimit';
import * as analyticsLib from '../../lib/analytics';
import * as pollLib from '../../lib/poll';
import * as webPollLib from '../../lib/webPoll';
import Cache from '../../helpers/cache';

export const prepareData = (req, res, next) => {
  req.user.id && (req.userId = req.user.id);
  req.userId && !req.user.id && (req.user.id = req.userId);
  next();
};

const stopWebPoll = async (req, res, next) => {
  try {
    const { pollIdToStop: pollId } = req.data || {};
    if (!pollId) {
      return next();
    }
    await webPollLib.stopPoll(pollId);
    next();
  } catch (err) {
    next(err);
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
      canSkip: false,
      timeLimit: -1,
      stayTunedBackground: 'none',
      stayTunedTemplate: 'spectrum',
      storyLinkImage: null,
      storyLinkText: null,
      storyLinkURL: null,
      widgetVoting: true,
    },
    anonymousVoting: false,
    isActive: true,
    keywordsEnabled: false,
    options: [
      {
        text: 'Multi-Choice',
        optionImage: '833dac145f0b4e02ce591504981a34b8',
        nextLink: '',
        nextLinkType: '',
      },
      {
        text: 'Open Ended',
        optionImage: 'ba26dfc8fc95b4f4cc5e24bdf145b362',
        nextLink: '',
        nextLinkType: '',
      },
      {
        text: 'Word Cloud',
        optionImage: 'd4074419d855c69fa1197adbe629a203',
        nextLink: '',
        nextLinkType: '',
      },
    ],
    profanityFilterEnabled: false,
    question: "Sample Question: What's your favorite type of poll?",
    scheduled: false,
    scheduledStart: null,
    scheduledStop: null,
    sideEffects: [],
    sources: {
      WEB: true,
    },
    textReply: 'Thank you. Powered by Digital Joy',
    type: 'poll',
    voteLimit: 1,
    voteLimitPeriod: 'year',
  };
  next();
};

const checkIfActivePollExist = async (req, res, next) => {
  try {
    if (!req.body.isActive || (req.data || {}).newUser) return next();

    const poll = await pollLib.get.active(req.userId);

    if (!poll) return next();

    await Cache.invalidatePollByPhoneCache(poll.phoneNumber);
    await pollLib.update.updateByKeyValues(poll.id, req.userId, ['isActive'], [false]);
    await pollLib.update.pollSettingByPollId(poll.id, { scheduled: false });

    req.data = req.data || {};
    if (!poll.scheduled || poll.scheduled === false) {
      req.data.pollIdToStop = +poll.id;
    }
    next();
  } catch (err) {
    next(err);
  }
};

const createPollInMedias = async (req, res, next) => {
  const ERROR_ID = 'CREATE_POLL_IN_MEDIAS';
  try {
    const { sources } = req.body;
    if (!sources || !Object.keys(sources).filter((key) => sources[key]).length) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'no_source_selected',
        statusCode: 400,
      });
    }

    if ((sources.FB || {}).type === 'hashtag') {
      await createFBPoll(req.userId, req.body);
    }
    next();
  } catch (err) {
    next(err);
  }
};

const insertIntoRDS = async (req, res, next) => {
  // Engage list bumps positions so a new poll appears at the top.
  // Poll-group questions use absolute UI order in `position`; bumping
  // already-created siblings during create corrupts that order (BAL-5626).
  if (req.body.product !== 'pollGroup') {
    await pollLib.update.pollPositions(req.userId);
  }

  const pollId = await pollLib.create.poll(req.userId, req.body);
  req.body.pollId = pollId;

  const questionId = await pollLib.create.pollQuestion(req.body);
  req.body.questionId = questionId;

  await pollLib.create.bulkInsertOptions(req.body);

  if ((req.body.WEB || {}).correctOptionId) {
    await pollLib.update.correctOptionId(req.body);
  }

  await insertPollSettings(req, res, next);
};

export const insertPollSettings = async (req, res, next) => {
  try {
    await pollLib.create.pollSettings(req.body, req.userId);
    next();
  } catch (err) {
    next(err);
  }
};

export const insertIntoDDB = async (req, res, next) => {
  try {
    const {
      userId,
      body: { demoPoll, pollId },
    } = req;

    const poll = await pollLib.get.byIdAndUserId(pollId, userId);
    const options = {
      poll,
      optionsToResetVotes: 'all',
    };

    if (demoPoll) {
      options.seedVotes = {
        WEB: () => Math.round(Math.random() * 99) + 1,
      };
    }

    await analyticsLib.edit(options);
    await pollLib.create.insertDataIntoDDB({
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
      user: { email },
      userId,
      body: { pollId, question, options, type, sources },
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
        mediums,
      },
    });
    (req.data || {}).newUser ? next() : res.send({ pollId });
  } catch (err) {
    next(err);
  }
};

export const isQuestionMissing = async (req, res, next) => {
  try {
    const {
      body: { question },
      user,
    } = req;
    const poll = await pollLib.get.byPollByQuestionAndUserId(question, user.id);
    if (poll) {
      throw new BallotError({
        id: 'QUESTION_EXISTS',
        message: 'Poll Exists',
        statusCode: 400,
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

export const createPoll = [
  prepareData,
  responseLimitApi.checkResponseLimit,
  checkIfActivePollExist,
  stopWebPoll,
  createPollInMedias,
  insertIntoRDS,
  insertIntoDDB,
  successHandler,
];
