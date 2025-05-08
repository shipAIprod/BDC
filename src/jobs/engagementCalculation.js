import Bull from 'bull';
import Redis from 'redis';
import { promisify } from 'util';
import * as pollLib from '../lib/poll';
import * as feedbackLib from '../lib/feedback';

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

// Process jobs
engagementQueue.process(async (job) => {
  const { userId, startTime } = job.data;
  console.log('Starting job processing for userId:', userId);

  try {
    const polls = await pollLib.get.getUserPolls(userId, '', true);
    job.progress(10);

    // Split polls by type efficiently using reduce
    const { polls: regularPolls, qas } = polls.reduce((acc, poll) => {
      if (poll.type === 'poll') {
        acc.polls.push(poll.id);
      } else {
        acc.qas.push(poll.id);
      }
      return acc;
    }, { polls: [], qas: [] });

    job.progress(20);
    console.log('Regular polls:', regularPolls.length, 'QAs:', qas.length);

    // Run both data fetches in parallel using batch operations
    const [voters, qaFeedbacks] = await Promise.all([
      pollLib.get.getVotersDataByPollIdsAndStartTimeInBatches(regularPolls, startTime),
      feedbackLib.getFeedbacksByIdsAndDateInBatches(qas, startTime)
    ]);
    job.progress(80);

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
