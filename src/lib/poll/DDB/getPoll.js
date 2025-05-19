import Poll from '../../../models/poll';
import WebPoll from '../../../models/web_poll';

export default async function (pollId, web = false) {
  if (!pollId || isNaN(Number(pollId))) {
    return false;
  }

  try {
    const Model = web === true ? WebPoll : Poll;
    const poll = await Model.findByPk(+pollId);

    if (!poll) {
      return false;
    }

    return poll.get({ plain: true });
  } catch (error) {
    console.error('Error fetching poll:', error);
    return false;
  }
}
