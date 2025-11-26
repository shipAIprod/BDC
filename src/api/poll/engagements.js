import moment from 'moment';
import _ from 'lodash';
import * as pollLib from '../../lib/poll';
import * as pollGroupLib from '../../lib/pollGroup';
import * as feedbackLib from '../../lib/feedback';
import * as userLib from '../../lib/userInfo';
import Redis from 'redis';
import { promisify } from 'util';
import { engagementQueue } from '../../jobs/engagementCalculation';

const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

const getAsync = promisify(cache.get).bind(cache);
const setexAsync = promisify(cache.setex).bind(cache);

export const getEngagementData = [
  async (req, res, next) => {
    try {
      const { startTime } = req.body;
      const cacheKey = `engagements:${req.user.id}:${startTime}`;

      // Try cache first
      const cachedData = await getAsync(cacheKey);
      if (cachedData) {
        console.log('cachedData', cachedData);
        return res.json(JSON.parse(cachedData));
      }

      // Check if calculation is in progress
      const processingKey = `processing:${cacheKey}`;
      const isProcessing = await getAsync(processingKey);

      if (isProcessing) {
        return res.status(202).json({
          status: 'processing',
          retryAfter: 5000
        });
      }

      // Set processing flag (expires in 5 minutes)
      await setexAsync(processingKey, 300, 'true');

      // Add job to queue
      const job = await engagementQueue.add({
        userId: req.user.id,
        startTime
      });

      // Return processing status
      res.status(202).json({
        status: 'processing',
        jobId: job.id,
        retryAfter: 5000
      });

    } catch (err) {
      next(err);
    }
  }
];

const getDefaultAnalyticsData = (pollOptions) =>
  pollOptions.reduce(
    (res, po) => {
      res.FB[`id${po.id}`] = 0;
      res.TW[`id${po.id}`] = 0;
      res.SMS[`id${po.id}`] = 0;
      res.CMS[`id${po.id}`] = 0;
      res.WEB[`id${po.id}`] = 0;

      return res;
    },
    { FB: {}, TW: {}, SMS: {}, CMS: {}, WEB: {} }
  );

export const getParticipantsStats = async (req, res, next) => {
  try {
    const [_polls, _pollGroups, userInfo] = await Promise.all([
      pollLib.get.getUserPolls(req.user.id),
      pollGroupLib.getAll({
        userId: req.user.id,
        pageNumber: 1,
        limit: 999999,
      }),
      userLib.get(req.user.id)
    ]);

    const filteredPollGroups = _pollGroups.filter((pg) => (userInfo.gamingPollGroups || []).includes(pg.pollGroupId));

    const pollIdsFromGroups = filteredPollGroups.reduce(
      (res, pg) => res.concat(pg.pollIds),
      []
    );

    const polls = _polls.reduce((list, poll) => {
      console.log('Checking poll:', poll.id, 'type:', poll.type, 'isActive:', poll.isActive,
        'inGroup:', pollIdsFromGroups.includes(poll.id));
      if (poll.isActive || pollIdsFromGroups.includes(poll.id)) {
        list.push(poll.toJSON());
        console.log('Added poll to list:', poll.id, 'type:', poll.type);
      };
      return list;
    }, []);

    const pollGroups = filteredPollGroups.map((pg) => ({
      id: pg.pollGroupId,
      name: pg.label,
      created: pg.dateModified,
      type: 'pollGroup',
      pollIds: pg.pollIds,
    }));

    const { voterStatsPromises, pollAnalyticsPromises } = polls.reduce(
      (res, poll) => {
        res.voterStatsPromises.push(pollLib.get.getVoters(poll.id));
        res.pollAnalyticsPromises.push(pollLib.get.pollAnalytics(poll.id, poll.type));

        return res;
      },
      { voterStatsPromises: [], pollAnalyticsPromises: [] }
    );

    const votersStats = await Promise.all(voterStatsPromises);
    const pollsAnalytics = await Promise.all(pollAnalyticsPromises);

    const statsResult = [];

    for (let i = 0; i < polls.length; i++) {
      const poll = polls[i];
      console.log('Processing poll:', poll.id, 'type:', poll.type);
      const votersStat = votersStats[i];
      const [pollQuestion] = poll.poll_questions;
      const pollOptions = pollQuestion.poll_options || [];
      const pollAnalytics =
        pollsAnalytics[i] || getDefaultAnalyticsData(pollOptions);
      const optionsData = pollOptions.map((po) => ({
        id: po.id,
        name: po.optionText,
        FB: _.get(pollAnalytics, `FB.id${po.id}`, 0),
        TW: _.get(pollAnalytics, `TW.id${po.id}`, 0),
        SMS: _.get(pollAnalytics, `SMS.id${po.id}`, 0),
        CMS: _.get(pollAnalytics, `CMS.id${po.id}`, 0),
        WEB: _.get(pollAnalytics, `WEB.id${po.id}`, 0),
        value: _.get(pollAnalytics, `Overall.id${po.id}`, 0),
      }));

      let overall = optionsData.reduce(
        (sum, od) => (sum += od.FB + od.TW + od.SMS + od.CMS + od.WEB),
        0
      );

      const participants = [...new Set(votersStat.map((vs) => vs.voterId))]
        .length;

      const isQA = poll.type === 'qa';
      const isRanking = poll.type === 'ranking';

      const feedbacks = [];
      let feedbackUniqueVoters = 0;

      if (isQA) {
        const _feedbacks = await feedbackLib.getByPollId(poll.id);

        feedbacks.push(..._feedbacks);
        feedbackUniqueVoters = Object.keys(_.groupBy(feedbacks, 'author')).length;
      } else if (isRanking) {
        overall = pollAnalytics.totalVotes;
      }

      const result = {
        type: isQA ? 'qa' : (isRanking ? 'ranking' : 'poll'),
        question: pollQuestion.question,
        participants: isQA ? feedbackUniqueVoters : participants,
        started: poll.updatedAt,
        id: poll.id,
        optionsData,
        overall: isQA ? feedbacks.length : overall,
        ...(isQA ? { feedbacks } : {}),
      };
      console.log('Final result for poll:', poll.id, 'type:', result.type, 'overall:', result.overall);
      statsResult.push(result);
    }

    const statsByPollId = statsResult.reduce(
      (res, sr) => ({ ...res, [sr.id]: sr }),
      {}
    );

    const finalResult = [
      ...statsResult.filter((sr) => !pollIdsFromGroups.includes(sr.id)),
      ...pollGroups.map((pg) => ({
        ...pg,
        polls: pg.pollIds.map((pollId) => statsByPollId[pollId]),
      })),
    ];

    res.json(finalResult);
  } catch (err) {
    next(err);
  }
};
