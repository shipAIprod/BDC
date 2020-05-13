import getPoll from '../../controllers/poll/getPoll';

let getPollFromRDS = (req, res) => {
  var id = req.params.id;
  if (!id) {
    return res.status(400).json({ error: 'missing parameter'});
  }

  getPoll.getPollByPollIdAndUserId(req.params.id, req.user.id, (poll) => {
    res.send(poll);
  }, (err) => {
    return res.status(404).json({ error: 'Poll does not exist'});
  });

};

export default [getPollFromRDS];
