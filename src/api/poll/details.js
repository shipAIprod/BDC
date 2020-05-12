import getPoll from '../../controllers/poll/getPoll';

let getPollFromRDS = (req, res) => {
  var id = req.params.id;
  if (!id) {
    return res.status(400).json({ error: 'missing parameter'});
  }

  getPoll.getPollByPollIdAndUserId(req.params.id, req.user.id, (poll) => {
    const result = poll.toJSON();
    result.poll_setting.smsNumber = req.user.formattedPhoneNumber;
    res.send(result);
  }, (err) => {
    return res.status(404).json({ error: 'Poll does not exist'});
  });

};

export default [getPollFromRDS];
