import PollVoter from '../../../models/poll_voter';

export default function (pollId, source) {
  if (!pollId || isNaN(Number(pollId))) {
    throw new Error('pollId is required');
  }

  return PollVoter.findAll({
    where: {
      pollId: +pollId,
      source: source,
    },
    raw: true,
  });
}
