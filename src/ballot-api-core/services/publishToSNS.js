import aws from 'aws-sdk';
import User from '../../models/user.js';
import WebPoll from '../../models/web_poll.js';
import { Op } from 'sequelize';
import * as responseLimitLib from '../../lib/responseLimit';
import VoteManager from '../../managers/vote';
import FeedbackManager from '../../managers/feedback';
import ResponseManager from '../../managers/response';

const sns = new aws.SNS();

/**
 * This function name is kept as publishToSNS for historical reasons.
 * It previously published messages to SNS for Vote and Feedback types, but has been refactored to directly call
 * processing services (VoteManager, FeedbackManager, ResponseManager) instead.
 */
async function publishToSNS(data, poll, extraData = {}) {
  const { isUsaNumber = false, isRankingPoll = false, preloadedUserInfo } = extraData;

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
    const logTiming = process.env.RECEIVE_SMS_TIMING === '1' || process.env.RECEIVE_SMS_TIMING === 'true';
    let getUserInfoMs = 0; let checkResponseCountMs = 0; let voteInjestMs = 0; let responseInjestMs = 0;
    const _t0 = logTiming ? Date.now() : 0;
    const userInfo = preloadedUserInfo !== undefined
      ? preloadedUserInfo
      : await getUserInfo(message, isUsaNumber);
    if (logTiming) getUserInfoMs = Date.now() - _t0;
    if (!userInfo) {
      console.error('[publishToSNS] getUserInfo returned null - DB lookup failed or user not found. accountId:', message.accountId, 'userId:', message.userId);
      return null;
    }
    message.userInfo = userInfo;
    message.userId = message.userInfo.userId;
    message.planActivatingDate = message.userInfo.planActivatingDate;
    message.planLengthName = message.userInfo.planLengthName;

    const _t1 = logTiming ? Date.now() : 0;
    const atLimit = await checkResponseCount(message);
    if (logTiming) checkResponseCountMs = Date.now() - _t1;
    if (atLimit) {
      throw {
        message: 'Response Limit reached. Not publishing to SNS',
        type: 'responseLimit',
      };
    }
    if (responseType === 'Vote') {
      try {
        const _t2 = logTiming ? Date.now() : 0;
        canVote = await VoteManager.injest(message, isRankingPoll);
        if (logTiming) voteInjestMs = Date.now() - _t2;
        if (logTiming) {
          const _t3 = Date.now();
          console.log('[receiveSMS-timing] publishToSNS', JSON.stringify({
            getUserInfoMs, checkResponseCountMs, voteInjestMs, responseInjestMs: 0,
          }));
        }
        ResponseManager.injest(message).catch((err) => {
          console.error('ResponseManager.injest (fire-and-forget) error:', err);
        });
      } catch (err) {
        console.error('Error in VoteManager.injest:', err);
        throw err;
      }
    } else if (responseType === 'Feedback') {
      console.log('call FeedbackManager.injest');
      try {
        canVote = await FeedbackManager.injest(message);
        await ResponseManager.injest(message);
      } catch (err) {
        console.error('Error in FeedbackManager.injest:', err);
        throw err;
      }
    }
    // Return value for Feedback/Vote
    // If you want to return something, you can return { voterId: data.voterId };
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
  const monthlyResponseCount = await responseLimitLib.getMonthlyResponseCount(userInfo.userId);
  let atLimit = false;
  if (monthlyResponseCount >= monthlyLimit) {
    atLimit = true;
  }
  // Fire and forget notification
  checkResponsePercent({
    ...userInfo,
    responseCount: monthlyResponseCount,
    planLimit: monthlyLimit,
  });
  return atLimit;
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
  try {
    const user = await User.findByPk(+userId);
    if (!user) {
      return null;
    } else {
      return user.get({ plain: true });
    }
  } catch (err) {
    console.error('Error in getUserInfoByUserId:', err);
    return null;
  }
}

async function getUserInfoByPhoneNumber(phoneNumber, isUsaNumber = false) {
  try {
    let user = await User.findOne({
      where: {
        phoneNumber: +phoneNumber,
      },
    });

    if (!user && isUsaNumber) {
      user = await User.findOne({
        where: {
          phoneNumber: +(phoneNumber.substring(1)),
        },
      });
    }

    if (!user) {
      return null;
    } else {
      return user.get({ plain: true });
    }
  } catch (err) {
    console.error('Error in getUserInfoByPhoneNumber:', err);
    return null;
  }
}

export { publishToSNS, checkResponseCount, getUserInfoByPhoneNumber };
