import getAnalyticsForPoll from '../../controllers/poll/DDB/getAnalyticsForPoll';

let getPollFromDDB = (req, res) => {
  if (!req.params.id) {
    return res.status(400).json({error: 'Missing parameter'});
  }

  getAnalyticsForPoll(req.params.id, (analytics) => {
    res.send(analytics);
  }, () => {
    return res.status(400).json({error: 'failed to get analytics data'});
  });
};

export default [getPollFromDDB];
