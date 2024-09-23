import moment from 'moment';
import * as pollLib from '../../lib/poll';

export const getEngagementData = [
  async (req, res, next) => {
    try {
      const startDate = moment(req.body.startTime, 'YYYY-MM-DD');

      const polls = await pollLib.get.getUserPolls(req.user.id, startDate);
      const pollIds = polls.map((p) => p.id);

      const voters = await pollLib.get.getVotersDataByPollIdsAndStartTime(pollIds, req.body.startTime);
      const engagementData = pollLib.get.getGraphData(voters, req.body.startTime);

      const engagementCount = pollIds.length;
      const responsesTotal = engagementData.total || 0;
      const webVotes = engagementData.sourceData.WEB || 0;
      const mobileVotes = engagementData.sourceData.SMS || 0;
      const graphData = engagementData.graphData;

      const engagementAverage = !responsesTotal || !engagementCount
        ? 0
        : Number.isInteger(responsesTotal / engagementCount)
        ? responsesTotal / engagementCount
        : (responsesTotal / engagementCount).toFixed(2);

      res.json({
        engagementCount,
        responsesTotal,
        webVotes,
        mobileVotes,
        graphData,
        engagementAverage,
      });
    } catch (err) {
      next(err);
    }
  }
];