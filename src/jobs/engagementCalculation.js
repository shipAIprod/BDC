import Bull from 'bull';
import Redis from 'redis';
import { promisify } from 'util';
import moment from 'moment';
import { Op } from 'sequelize';
import * as pollLib from '../lib/poll';
import UserPollResponses from '../models/user_poll_responses';

const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

const setexAsync = promisify(cache.setex).bind(cache);

// Create queue with retry options
const engagementQueue = new Bull('engagement-calculations', {
  redis: {
    host: process.env.CACHE_URL || '127.0.0.1',
    port: process.env.CACHE_PORT || 6379
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000
    },
    timeout: 300000, // 5 minutes
    removeOnComplete: true,
    removeOnFail: true
  },
  settings: {
    stalledInterval: 30000,
    maxStalledCount: 2,
    lockDuration: 300000
  }
});

// Helper function to build graphData from daily aggregated responses
const buildGraphDataFromDailyResponses = (dailyResponses, startTime = '2017-01-01') => {
  const now = moment();
  const start = moment(startTime, 'YYYY-MM-DD');
  const itemsCount = 10;
  const countBySubperiod = new Array(itemsCount).fill(0);
  const countBySource = { CMS: 0, FB: 0, SMS: 0, TW: 0, WEB: 0 };
  const subPeriod = (now.unix() - start.unix()) / itemsCount;

  // Group by date and sum totalCount for each day
  const dailyTotals = {};
  dailyResponses.forEach((row) => {
    const date = row.date;
    if (!dailyTotals[date]) {
      dailyTotals[date] = {
        totalCount: 0,
        WEB: 0,
        SMS: 0,
        CMS: 0,
        FB: 0,
        TW: 0,
      };
    }
    dailyTotals[date].totalCount += row.totalCount || 0;
    
    // Sum source counts from JSON columns
    const webData = row.WEB || {};
    const smsData = row.SMS || {};
    const cmsData = row.CMS || {};
    const fbData = row.FB || {};
    const twData = row.TW || {};
    
    // Sum all numeric values in each source JSON
    dailyTotals[date].WEB += Object.values(webData).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
    dailyTotals[date].SMS += Object.values(smsData).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
    dailyTotals[date].CMS += Object.values(cmsData).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
    dailyTotals[date].FB += Object.values(fbData).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
    dailyTotals[date].TW += Object.values(twData).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
  });

  // Distribute daily totals into subperiods
  Object.keys(dailyTotals).forEach((dateStr) => {
    const dateMoment = moment(dateStr, 'YYYY-MM-DD');
    const timeDiff = dateMoment.unix() - start.unix();
    const index = Math.floor(timeDiff / subPeriod);
    
    if (index >= 0 && index < itemsCount) {
      countBySubperiod[index] += dailyTotals[dateStr].totalCount;
    }
    
    // Accumulate source totals
    countBySource.WEB += dailyTotals[dateStr].WEB;
    countBySource.SMS += dailyTotals[dateStr].SMS;
    countBySource.CMS += dailyTotals[dateStr].CMS;
    countBySource.FB += dailyTotals[dateStr].FB;
    countBySource.TW += dailyTotals[dateStr].TW;
  });

  const total = Object.values(dailyTotals).reduce((sum, day) => sum + day.totalCount, 0);

  return {
    total,
    graphData: countBySubperiod,
    sourceData: countBySource,
  };
};

// Process jobs
engagementQueue.process(async (job) => {
  const { userId, startTime } = job.data;
  console.log('Starting job processing for userId:', userId);

  try {
    const polls = await pollLib.get.getUserPolls(userId, '', true);
    job.progress(10);

    // Get all poll IDs
    const allPollIds = polls.map((poll) => poll.id);
    const startDateStr = startTime || '2017-01-01';

    job.progress(20);
    console.log('[engagementCalculation] inputs:', {
      userId: +userId,
      startTime,
      startDateStr,
      nowDateStr: moment().toISOString().slice(0, 10),
    });
    console.log('[engagementCalculation] total polls:', allPollIds.length);
    console.log('[engagementCalculation] pollIds sample:', allPollIds.slice(0, 10));
    // If you are debugging a specific pollId, you can quickly check it here by searching in this output.

    // Get all daily aggregated responses from user_poll_responses
    const where = {
      userId: +userId,
      pollId: { [Op.in]: allPollIds },
      date: { [Op.gte]: startDateStr },
    };
    console.log('[engagementCalculation] user_poll_responses where:', JSON.stringify(where));

    const dailyResponses = allPollIds.length > 0
      ? await UserPollResponses.findAll({
          where,
          attributes: ['date', 'totalCount', 'WEB', 'SMS', 'CMS', 'FB', 'TW'],
          raw: true,
          order: [['date', 'ASC']],
        })
      : [];

    job.progress(60);
    console.log('[engagementCalculation] dailyResponses rows:', dailyResponses.length);
    if (dailyResponses.length > 0) {
      console.log('[engagementCalculation] dailyResponses sample:', dailyResponses.slice(0, 5));
    }

    // Cross-check totals via DB SUM vs JS reduce
    const dbSumTotalCount = allPollIds.length > 0
      ? await UserPollResponses.sum('totalCount', { where })
      : 0;
    console.log('[engagementCalculation] dbSumTotalCount:', dbSumTotalCount);

    // Build graphData from daily responses
    const engagementData = buildGraphDataFromDailyResponses(dailyResponses, startTime);

    // Calculate responsesTotal by summing all totalCount
    const responsesTotal = dailyResponses.reduce((sum, row) => sum + (row.totalCount || 0), 0);

    console.log('[engagementCalculation] responsesTotal (js reduce):', responsesTotal);
    console.log('[engagementCalculation] responsesTotal (db sum):', dbSumTotalCount || 0);
    console.log('[engagementCalculation] source totals:', engagementData.sourceData);
    console.log('[engagementCalculation] graphData:', engagementData.graphData);

    job.progress(80);

    const result = {
      engagementCount: polls.length,
      responsesTotal: responsesTotal || 0,
      webVotes: engagementData.sourceData.WEB || 0,
      mobileVotes: engagementData.sourceData.SMS || 0,
      graphData: engagementData.graphData,
      engagementAverage: !responsesTotal || !polls.length ? 0 :
        Number.isInteger(responsesTotal / polls.length) ?
          responsesTotal / polls.length :
          (responsesTotal / polls.length).toFixed(2)
    };

    // Cache result for 5 minutes
    const cacheKey = `engagements:${userId}:${startTime}`;
    console.log('Caching result with key:', cacheKey);
    await setexAsync(cacheKey, 300, JSON.stringify(result));

    job.progress(100);

    return result;
  } catch (err) {
    console.error('Job failed:', err);
    throw err;
  }
});

// Handle failed jobs
engagementQueue.on('failed', (job, err) => {
  console.error('Job failed:', job.id, err);
});

engagementQueue.on('progress', (job, progress) => {
  console.log(`Job ${job.id} is ${progress}% done`);
});

engagementQueue.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed`);
});

engagementQueue.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
});

engagementQueue.on('stalled', (job) => {
  console.warn(`Job ${job.id} stalled`);
});

export { engagementQueue };
