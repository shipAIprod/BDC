import Poll from '../../../models/poll';
import WebPoll from '../../../models/web_poll';
import ActivePollId from '../../../models/active_poll_id';
import TwitterHashtags from './twitterHashtags';
import * as get from '../get';
import clients from '../../../api/event/clients';
import BallotError from '../../../lib/errors/BallotError';

const removePollFromPollTable = async (pollId) => {
  try {
    return await Poll.update(
      { isDeleted: true },
      {
        where: { id: +pollId },
      }
    );
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_POLL_FROM_POLL_TABLE', message: err });
  }
};

const removePollFromWebPollTable = async (pollId, isDeletion) => {
  try {
    if (!isDeletion) return false;
    return await WebPoll.destroy({
      where: { pollId: +pollId },
    });
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_POLL_FROM_WEB_TABLE', message: err });
  }
};

export const removePollId = async (pollId = null, userId = null) => {
  try {
    return await ActivePollId.destroy({
      where: userId ? { userId: +userId } : { pollId: +pollId },
    });
  } catch (err) {
    throw new BallotError({ id: 'REMOVE_POLL_ID', message: err });
  }
};

export const notifyClients = async (userId, pollId, isDeletion) => {
  if (!userId || !pollId) return;

  const { accountName, polls } = await get.getActiveInfoByUserId(userId);
  const removedPollId = isDeletion ? pollId : undefined;
  const payload = (polls.length && { ...polls[0], removedPollId }) || {
    removedPollId,
  };
  await clients.broadcast('/poll', accountName, 'newActive', payload);
};

const removePoll = ({ pollId, isDeletion, userId }) => {
  return Promise.all([
    removePollId(pollId),
    removePollFromPollTable(pollId),
    removePollFromWebPollTable(pollId, isDeletion),
    TwitterHashtags.remove(pollId),
    notifyClients(userId, pollId, isDeletion),
  ]);
};

export default removePoll;
