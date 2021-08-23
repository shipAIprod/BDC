import getUser from '../../controllers/user/get';
import * as getFeedbackController from '../../controllers/feedback/get';
import * as updateFeedback from '../../controllers/feedback/update';
import * as customerApi from '../customer';
import * as pollLib from '../../lib/poll';
import BallotError from '../../lib/errors/BallotError';

const skipEmailCheckRoutes = ['/poll/:pollId'];

export const authoriseWithToken = (req, res, next) => {
  if (req.query.output === 'xml') {
    res.set('Content-Type', 'text/xml');
  }
  if (!req.query.token) {
    return res.send(
      customerApi.errorHandler(320, 'Token is required!', req.query.output)
    );
  }

  if (!req.query.email && skipEmailCheckRoutes.indexOf(req.route.path) === -1) {
    return res.send(
      customerApi.errorHandler(321, 'Email is required!', req.query.output)
    );
  }
  const providedEmail = req.query.email;

  getUser.usingToken(
    req.query.token,
    (user) => {
      if (
        user.email !== providedEmail &&
        skipEmailCheckRoutes.indexOf(req.route.path) === -1
      ) {
        return res.send(
          customerApi.errorHandler(325, 'No user matched!', req.query.output)
        );
      }

      req.userFromCustomerAPI = user;
      next();
    },
    (err) => {
      console.log('error when authenticating the user', err);
      res.send(
        customerApi.errorHandler(
          400,
          'Not authorized to access this poll!',
          req.query.output
        )
      );
    }
  );
};

export const getPollDetails = async (req, res, next) => {
  try {
    const pollId = req.params.pollId;
    if (pollId === 'active') {
      const poll = await pollLib.get.active(req.userFromCustomerAPI.id);
      if (poll) {
        req.poll = poll;
        return next();
      }

      return res.send(customerApi.noActivePoll(req.query.output));
    }

    if (isNaN(+pollId)) {
      throw new BallotError({
        id: 'GET_POLL_DETAILS',
        message: 'Not authorized to access this poll!',
        statusCode: 400,
      });
    }

    const poll = await pollLib.get.byIdAndUserId(
      pollId,
      req.userFromCustomerAPI.id
    );
    req.poll = poll;
    next();
  } catch (err) {
    next(err);
  }
};

export const getPollAnalytics = (req, res, next) => {
  pollLib.ddb.getAnalyticsForPoll(
    req.poll.id,
    (analytics) => {
      req.poll.analytics = analytics;
      next();
    },
    () => {
      return res.status(400).json({ error: 'failed to get analytics data' });
    }
  );
};

export const getPollList = async (req, res, next) => {
  try {
    const polls = await pollLib.get.minimalPollList(req.userFromCustomerAPI.id);
    req.polls = polls;
    next();
  } catch (err) {
    next(err);
  }
};

export const getFeedback = (req, res, next) => {
  const stateExpression = {
    selected:
      (req.query.is_starred && req.query.is_starred === 'true') ||
      req.query.is_starred === '1'
        ? 'starred'
        : false,
    excluded:
      (req.query.is_starred && req.query.is_starred === 'false') ||
      req.query.is_starred === '0'
        ? 'starred'
        : false,
  };

  // @todo: Migrate to SLS
  getFeedbackController.list(
    {
      userId: req.userFromCustomerAPI.id,
      properties: stateExpression,
    },
    (err, data) => {
      if (err) {
        console.log('error when getting feedback list ', err);
        return res.send(
          customerApi.errorHandler(
            500,
            'Error when getting feedback',
            req.query.output
          )
        );
      }
      req.feedbackList = data;
      next();
    }
  );
};

export const formReqForPollCreation = (req, res, next) => {
  const data = {
    isActive: true,
    sources: {},
  };

  req.userId = req.userFromCustomerAPI.id;
  res.errorHandler = (err, source) => {
    console.log('error when creating poll for customer APIs', err);
    if (source === 'TW') {
      return res.send(
        customerApi.errorHandler(
          327,
          'Warning: Poll failed post on Twitter. ' +
            'It might be due to the tweet length exceeding 280 characters or an issue with authorization.',
          req.query.output
        )
      );
    }
    res.send(
      customerApi.errorHandler(
        400,
        'Error: Failed to create poll',
        req.query.output
      )
    );
  };

  res.successHandler = () => {
    customerApi.forCreatePoll(res, req.body.pollId, req.query.output);
  };

  if (!req.query.question) {
    return res.send(
      customerApi.errorHandler(
        322,
        'Error: Question text is required',
        req.query.output
      )
    );
  }

  if (!req.query.options) {
    return res.send(
      customerApi.errorHandler(
        323,
        'Error: Poll options/choices are missing',
        req.query.output
      )
    );
  }

  data.question = req.query.question;
  let options = req.query.options.split('|');
  if (!options || !options.length || options.length < 2) {
    return res.send(
      customerApi.errorHandler(
        324,
        'Error: Need at least 2 poll options/choices',
        req.query.output
      )
    );
  }
  data.options = [];
  let option;
  for (let i = 0; i < options.length; i++) {
    option = {
      text: options[i],
    };
    if (req.query.twitterEnabled) {
      option.TWHashtag = options[i];
    }
    data.options.push(option);
  }

  if (req.query.smsEnabled) {
    data.sources.SMS = true;
    data.textReply = req.query.textReply;
  }

  if (req.query.fbEnabled) {
    if (!req.query.fbPage || !req.query.fbPost) {
      return res.send(
        customerApi.errorHandler(
          326,
          "Sorry, we can't find your facebook account.",
          req.query.output
        )
      );
    }

    data.sources.FB = true;
    data.FB = {
      type: 'media',
      page: req.query.fbPage,
      postId: req.query.fbPost,
    };
  }

  if (req.query.twitterEnabled) {
    data.TW = {
      TWText: data.question,
    };
    data.sources.TW = true;
  }

  req.body = data;
  next();
};

export const stopPoll = async (req, res, next) => {
  try {
    const { pollId } = req.query;
    if (!pollId) {
      return res.send(
        customerApi.errorHandler(328, 'Poll ID is missing', req.query.output)
      );
    }

    await pollLib.update.stop(pollId, req.userFromCustomerAPI.id);
    next();
  } catch (err) {
    next(err);
  }
};

export const starFeedback = async (req, res, next) => {
  const star = req.query.star && req.query.star === '0' ? false : true;
  try {
    await updateFeedback.state(
      req.userFromCustomerAPI.id,
      req.query.feedbackId,
      star ? 'starred' : 'archived'
    );
    next();
  } catch (err) {
    if (err.code === 'ConditionalCheckFailedException') {
      return res.send(
        customerApi.errorHandler(
          400,
          'Not authorized to modify this comment!',
          req.query.output
        )
      );
    }
    console.log('error when starring the feedback', err);
    return res.send(
      customerApi.errorHandler(
        500,
        'Error when starring the feedback',
        req.query.output
      )
    );
  }
};

export const log = (req, res) => {
  try {
    const message = JSON.parse(req.body.message);
    console.log('[EXT-LOG][MSG]', message);
  } catch (e) {
    console.log('bad message');
  }
  res.status(200).end();
};

export const responseHandlerForPoll = customerApi.forPoll;
export const responseHandlerForPollList = customerApi.forPollList;
export const responseHandlerForFeedback = customerApi.forFeedback;
export const responseHandlerForStopPoll = customerApi.forStopPoll;
export const responseHandlerForStarFeedback = customerApi.forStarFeedback;
export const responseHandlerForCreatePoll = customerApi.forCreatePoll;
