import getPoll from '../../controllers/poll/getPoll';

export default function(req, res, next) {
  let pollId = req.params.pollId;
  if (!pollId || isNaN(parseInt(pollId))) {
    return res.status(400).json({error: 'Invalid pollId'});
  }
  getPoll.getPollOwner(pollId, (error, userId) => {
    if (error) {
      return res.status(400).json({error: 'Failed to get owner'});
    }
    if (userId === req.user.id) {
      next();
    } else {
      return res.status(400).json({error: 'Not authorized to access this poll'});
    }
  });
}
