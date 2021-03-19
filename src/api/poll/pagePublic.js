import * as pollLib from '../../lib/poll';
import BallotError from '../../lib/errors/BallotError';

export const getPublicPollPage = async (req, res, next) => {
  try {
    const ERROR_ID = 'GET_PUBLICK_POLL_PAGE';
    const pollId = Number(req.params.pollText.substring(req.params.pollText.lastIndexOf('-') + 1));
    if (isNaN(pollId)) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Invalid pollId',
        statusCode: 400
      });
    }

    const poll = await pollLib.get.byId(pollId);
    if (
      !poll
      || !poll.poll_questions.length
      || !poll.poll_questions[0].question.length
    ) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Poll not found',
        statusCode: 404
      });
    }

    res.render('singlePollPublic', {
      basePath: process.env.API_ROOT,
      questionText: poll.poll_questions[0].question
    });
  } catch (err) {
    next(err);
  }
};
