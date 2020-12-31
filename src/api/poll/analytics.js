import getAnalyticsForPoll from '../../controllers/poll/DDB/getAnalyticsForPoll';
import track from '../../lib/providers/tracking';

const getPollFromDDB = (req, res) => {
  const {
    user: {
      email
    }
  } = req;
  if (!req.params.id) {
    return res.status(400).json({error: 'Missing parameter'});
  }

  getAnalyticsForPoll(req.params.id, async (analytics) => {
    // @todo: How to reduce the frequency of sending this?
    await track({
      event_type: 'pollAnalytics',
      user_id: email,
      event_properties: {
        pollId: req.params.id,
        analytics
      }
    });
    res.send(analytics);
  }, () => {
    return res.status(400).json({error: 'failed to get analytics data'});
  });
};

export default [getPollFromDDB];
