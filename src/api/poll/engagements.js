import moment from 'moment';
import _ from 'lodash';
import * as pollLib from '../../lib/poll';
import * as pollGroupLib from '../../lib/pollGroup';
import * as feedbackLib from '../../lib/feedback';
import * as userLib from '../../lib/userInfo';
import Redis from 'redis';
import { promisify } from 'util';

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

      const polls = await pollLib.get.getUserPolls(req.user.id, '', true);

      // Split polls by type efficiently using reduce
      const { polls: regularPolls, qas } = polls.reduce((acc, poll) => {
        if (poll.type === 'poll') {
          acc.polls.push(poll.id);
        } else {
          acc.qas.push(poll.id);
        }
        return acc;
      }, { polls: [], qas: [] });

      // Run both data fetches in parallel
      const [voters, qaFeedbacks] = await Promise.all([
        pollLib.get.getVotersDataByPollIdsAndStartTime(regularPolls, startTime),
        feedbackLib.getFeedbacksByIdsAndDate(qas, startTime)
      ]);

      const engagementData = pollLib.get.getGraphData(voters, startTime);
      feedbackLib.applyGraphData(engagementData, qaFeedbacks, startTime);

      const result = {
        engagementCount: polls.length,
        responsesTotal: engagementData.total || 0,
        webVotes: engagementData.sourceData.WEB || 0,
        mobileVotes: engagementData.sourceData.SMS || 0,
        graphData: engagementData.graphData,
        engagementAverage: !engagementData.total || !polls.length ? 0 :
          Number.isInteger(engagementData.total / polls.length) ?
            engagementData.total / polls.length :
            (engagementData.total / polls.length).toFixed(2)
      };

      await setexAsync(cacheKey, 300, JSON.stringify(result));

      res.json(result);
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
      if (poll.isActive || pollIdsFromGroups.includes(poll.id)) {
        list.push(poll.toJSON());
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
        res.pollAnalyticsPromises.push(pollLib.get.pollAnalytics(poll.id));

        return res;
      },
      { voterStatsPromises: [], pollAnalyticsPromises: [] }
    );

    const votersStats = await Promise.all(voterStatsPromises);
    const pollsAnalytics = await Promise.all(pollAnalyticsPromises);

    const statsResult = [];

    for (let i = 0; i < polls.length; i++) {
      const poll = polls[i];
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

      const overall = optionsData.reduce(
        (sum, od) => (sum += od.FB + od.TW + od.SMS + od.CMS + od.WEB),
        0
      );

      const participants = [...new Set(votersStat.map((vs) => vs.voterId))]
        .length;

      const isQA = poll.type !== 'poll';

      const feedbacks = [];
      let feedbackUniqueVoters = 0;

      if (isQA) {
        const _feedbacks = await feedbackLib.getByPollId(poll.id);

        feedbacks.push(..._feedbacks);
        feedbackUniqueVoters = Object.keys(_.groupBy(feedbacks, 'author')).length;
      }

      statsResult.push({
        type: isQA ? 'qa' : 'poll',
        question: pollQuestion.question,
        participants: isQA ? feedbackUniqueVoters : participants,
        started: poll.updatedAt,
        id: poll.id,
        optionsData,
        overall: isQA ? feedbacks.length : overall,
        ...(isQA ? { feedbacks } : {}),
      });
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
