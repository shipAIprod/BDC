import * as pollLib from '../../lib/poll';
import BallotError from '../../lib/errors/BallotError';

export const getPollList = async (req, res, next) => {
  try {
    const {
      page,
      limit,
      filter,
      question,
      product = 'engage',
      minimal
    } = req.query;
    if (minimal) {
      const polls = await pollLib.get.minimalPollList(req.user.id);
      return res.json(polls);
    }

    if (isNaN(+page) || isNaN(+limit)) {
      throw new BallotError({
        id: 'GET_POLL_LIST',
        message: 'Bad request',
        statusCode: 400
      });
    }

    const listOptions = {
      userId: req.user.id,
      product,
      page,
      limit
    };

    if (Array.isArray(filter) && filter.length) {
      listOptions.filter = filter;
    }

    if (typeof question === 'string' && question.length) {
      listOptions.question = question;
    }

    const polls = await pollLib.get.paginatedList(listOptions);
    res.json(polls);
  } catch (err) {
    next(err);
  }
};
