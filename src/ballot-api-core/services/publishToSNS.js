import aws from 'aws-sdk';
import User from '../../models/user.js';
import WebPoll from '../../models/web_poll.js';
import { Op } from 'sequelize';
import * as responseLimitLib from '../../lib/responseLimit';
import VoteManager from '../../managers/vote';
import FeedbackManager from '../../managers/feedback';
import ResponseManager from '../../managers/response';
import Cache from '../../helpers/cache';

const sns = new aws.SNS();

const USER_CACHE_TTL = 60;          // seconds
const RESP_COUNT_CACHE_TTL = 30;    // seconds

/**
 * This function name is kept as publishToSNS for historical reasons.
 * It previously published messages to SNS for Vote and Feedback types, but has been refactored to directly call
 * processing services (VoteManager, FeedbackManager, ResponseManager) instead.
 */
async function publishToSNS(data, poll, extraData = {}) {
  const { isUsaNumber = false, isRankingPoll = false } = extraData;

  if (!data.type) {
    console.log('no type found in data', data);
    return null;
  }
  let canVote = false;
  for (const responseType of data.type) {
    let message = JSON.parse(JSON.stringify(data));
    message.type = responseType;
    if (poll) {
      message.pollInfo = poll;
    }
    if (['Vote', 'Feedback'].indexOf(responseType) === -1) {
      await pushToSNS(message, responseType);
      continue;
    }

    const t0 = Date.now();
    const userInfo = await getUserInfo(message, isUsaNumber);
    const getUserInfoMs = Date.now() - t0;

    if (!userInfo) {
      console.error('[publishToSNS] getUserInfo returned null.',
        'accountId:', message.accountId, 'userId:', message.userId);
      return null;
    }
    message.userInfo = userInfo;
    message.userId = message.userInfo.userId;
    message.planActivatingDate = message.userInfo.planActivatingDate;
    message.planLengthName = message.userInfo.planLengthName;

    const t1 = Date.now();
    const { atLimit, cacheKey } = await checkResponseCount(message);
    const checkResponseCountMs = Date.now() - t1;

    if (atLimit) {
      throw {
        message: 'Response Limit reached. Not publishing to SNS',
        type: 'responseLimit',
      };
    }

    // Increment cache before processing so concurrent votes see updated count.
    // Prevents race where multiple votes read same cached count and all pass limit.
    Cache.incrCacheNumber(cacheKey, RESP_COUNT_CACHE_TTL);

    if (responseType === 'Vote') {
      try {
        const t2 = Date.now();
        canVote = await VoteManager.injest(message, isRankingPoll);
        const voteInjestMs = Date.now() - t2;

        // Fire-and-forget: daily response tracking is non-critical
        const t3 = Date.now();
        ResponseManager.injest(message).catch((err) => {
          console.error('publishToSNS: ResponseManager error:', err.message);
        });
        const responseInjestMs = Date.now() - t3;

        const vTimings = { getUserInfoMs, checkResponseCountMs, voteInjestMs, responseInjestMs };
        if (process.env.LOG_RECEIVE_SMS_TIMING === '1' || process.env.LOG_RECEIVE_SMS_TIMING === 'true') {
          console.log(`[receiveSMS-timing] publishToSNS ${JSON.stringify(vTimings)}`);
        }
      } catch (err) {
        console.error('Error in VoteManager.injest:', err);
        throw err;
      }
    } else if (responseType === 'Feedback') {
      console.log('call FeedbackManager.injest');
      try {
        const t2 = Date.now();
        canVote = await FeedbackManager.injest(message);
        const feedbackInjestMs = Date.now() - t2;

        ResponseManager.injest(message).catch((err) => {
          console.error('publishToSNS: Background ResponseManager error:', err.message);
        });

        const fTimings = { getUserInfoMs, checkResponseCountMs, feedbackInjestMs };
        if (process.env.LOG_RECEIVE_SMS_TIMING === '1' || process.env.LOG_RECEIVE_SMS_TIMING === 'true') {
          console.log(`[receiveSMS-timing] publishToSNS ${JSON.stringify(fTimings)}`);
        }
      } catch (err) {
        console.error('Error in FeedbackManager.injest:', err);
        throw err;
      }
    }
  }
  return { voterId: data.voterId, canVote };
}

function pushToSNS(message, responseType) {
  console.log('pushToSNS', message);
  return new Promise((resolve, reject) => {
    sns.publish(
      {
        Message: JSON.stringify(message),
        TopicArn: `arn:aws:sns:${process.env.SERVERLESS_REGION}:${process.env.AWS_ACCOUNT_ID}:${responseType}`,
      },
      (error, data) => {
        if (error) {
          console.error(error);
          return reject({ message: 'Failed to publish @ publishToSNS' });
        }
        console.log('SNS push sent', message);
        resolve();
      },
    );
  });
}

async function checkResponseCount({ userInfo }) {
  const monthlyLimit =
    userInfo.planLengthName === 'year' ? responseLimitLib.getMonthlyLimit(userInfo.planLimit) : userInfo.planLimit;

  // Try Redis cache first to avoid 2 DB queries per vote
  const cacheKey = `monthly_resp_count:${userInfo.userId}`;
  let monthlyResponseCount = await Cache.getCacheNumber(cacheKey);

  if (monthlyResponseCount === null) {
    monthlyResponseCount = await responseLimitLib.getMonthlyResponseCount(userInfo.userId);
    await Cache.setCacheNumber(cacheKey, monthlyResponseCount, RESP_COUNT_CACHE_TTL);
  }

  const atLimit = monthlyResponseCount >= monthlyLimit;

  // Fire and forget notification
  checkResponsePercent({
    ...userInfo,
    responseCount: monthlyResponseCount,
    planLimit: monthlyLimit,
  });
  return { atLimit, cacheKey };
}

async function checkResponsePercent({ responseCount, planLimit, email, userId, notification }) {
  let data = {
    emailTo: email,
    type: ['sendEmail'],
    userId: userId,
  };

  if (notification) {
    if (responseCount + 1 >= planLimit) {
      if (!notification['100percent']) {
        data.emailType = '100percent';
      }
    } else if (responseCount + 1 >= Math.ceil(planLimit * 0.75)) {
      if (!notification['75percent']) {
        data.emailType = '75percent';
      }
    }
  }

  if (!data.emailType) return;
  try {
    await publishToSNS(data, null);
    console.log('Email SNS is pushed');
  } catch (err) {
    console.log(err);
  }
}

async function getUserInfo(data, isUsaNumber = false) {
  if (data.userId) {
    return await getUserInfoByUserId(data.userId);
  } else if (data.accountId) {
    return await getUserInfoByPhoneNumber(data.accountId, isUsaNumber);
  } else {
    return null;
  }
}

async function getUserInfoByUserId(userId) {
  const cacheKey = `user:id:${userId}`;
  const cached = await Cache.getJsonCache(cacheKey);
  if (cached) return cached;

  try {
    const user = await User.findByPk(+userId);
    if (!user) return null;
    const plain = user.get({ plain: true });
    await Cache.setJsonCache(cacheKey, plain, USER_CACHE_TTL);
    return plain;
  } catch (err) {
    console.error('Error in getUserInfoByUserId:', err);
    return null;
  }
}

async function getUserInfoByPhoneNumber(phoneNumber, isUsaNumber = false) {
  const cacheKey = `user:phone:${phoneNumber}`;
  const cached = await Cache.getJsonCache(cacheKey);
  if (cached) return cached;

  try {
    let user = await User.findOne({
      where: { phoneNumber: +phoneNumber },
    });

    if (!user && isUsaNumber) {
      user = await User.findOne({
        where: { phoneNumber: +(phoneNumber.substring(1)) },
      });
    }

    if (!user) return null;
    const plain = user.get({ plain: true });
    await Cache.setJsonCache(cacheKey, plain, USER_CACHE_TTL);
    return plain;
  } catch (err) {
    console.error('Error in getUserInfoByPhoneNumber:', err);
    return null;
  }
}

export { publishToSNS, checkResponseCount, getUserInfoByPhoneNumber };
