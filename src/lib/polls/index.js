import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import BallotError from '../errors/BallotError';

const maxPolls = 50;

export const getAllPolls = async ({ userId, limit = maxPolls}) => {
  try {
    const polls = await Poll.findAll({
      where: {
        userId,
        isDeleted: false
      },
      order: [
        ['position', 'ASC']
      ],
      limit,
      include: [
        {
          model: PollQuestion,
          include: PollOption
        },
      ],
    });
    return polls
    .filter(({ poll_questions = [] }) => {
      if (!poll_questions.length) {
        return false;
      }
      const [{
        question,
        poll_options: options
      }] = poll_questions;
      if (!(question || '').length || !(options || []).length) {
        return false;
      }
      return true;
    })
    .map(({ id, poll_questions }) => {
      const [{
        question,
        poll_options: options
      }] = poll_questions;
      return {
        id,
        question,
        options: options.map(({ id, optionText: text }) =>
          ({ id, text })
        )
      };
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ALL_POLLS',
      statusCode: 500
    });
  }
};