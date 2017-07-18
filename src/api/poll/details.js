import getPoll from '../../controllers/poll/getPoll';

let getPollFromRDS = (req, res) => {
  var id = req.params.id;
  if (!id) {
    return res.status(400).json({ error: 'missing parameter'});
  }

  getPoll.getPollById(req.params.id, req.user.id, (poll) => {
    res.send(poll);
  }, () => {
    return res.status(400).json({ error: 'Poll does not exist'});
  });

};

export default [getPollFromRDS];
