import PollOption from '../../models/poll_option';
import BallotError from '../errors/BallotError';

export { default as removePollDDB } from './DDB/removePoll';


export const removePollOptions = async (questionId, optionIds) => {
  try {
    return await PollOption.destroy({
      where: { questionId, id: optionIds },
    });
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_POLL_OPTIONS', message: err });
  }
};