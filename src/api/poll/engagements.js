import * as pollLib from '../../lib/poll';

export const getEngagementData = [
  async (req, res, next) => {
    try {
      const engagementData = await pollLib.get.pollVotesDataByStartTime(req.body.pollId, req.body.startTime);
      res.json(engagementData);
    } catch (err) {
      next(err);
    }
  }
];