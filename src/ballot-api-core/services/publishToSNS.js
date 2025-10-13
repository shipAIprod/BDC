import aws from 'aws-sdk';
import User from '../../models/user.js';
import WebPoll from '../../models/web_poll.js';
import PollVoter from '../../models/poll_voter.js';
import { Op } from 'sequelize';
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
  const { isUsaNumber = false, isRankingPoll = false } = extraData;

  console.log('executing publishToSNS', data, poll.pollId, extraData);
  if (!data.type) {
    console.log('no type found in data', data);
    return null;
  }
  let canVote = false;
  for (const responseType of data.type) {
    console.log('gonna publishToSNS for responseType', responseType);
    let message = JSON.parse(JSON.stringify(data));
    message.type = responseType;
    console.log('gonna publishToSNS for message', message);
    if (poll) {
      console.log('gonna publishToSNS for poll', poll.pollId);
      message.pollInfo = poll;
    }
    if (['Vote', 'Feedback'].indexOf(responseType) === -1) {
      console.log('gonna publishToSNS for pushToSNS', message);
      await pushToSNS(message, responseType);
      continue;
    }
    console.log('gonna getUserInfo', message.voterId);
    const userInfo = await getUserInfo(message, isUsaNumber);
    if (!userInfo) return null;
    message.userInfo = userInfo;
    message.userId = message.userInfo.userId;
    message.planActivatingDate = message.userInfo.planActivatingDate;
    message.planLengthName = message.userInfo.planLengthName;

    console.log('gonna checkResponseCount');
    const atLimit = await checkResponseCount(message);
    console.log('atLimit', atLimit);
    if (atLimit) {
      throw {
        message: 'Response Limit reached. Not publishing to SNS',
        type: 'responseLimit',
      };
    }
    if (responseType === 'Vote') {
      console.log('call VoteManager.injest');
      try {
        canVote = await VoteManager.injest(message, isRankingPoll);
        console.log('retrieved canVote', canVote);
        await ResponseManager.injest(message);
      } catch (err) {
        console.error('Error in VoteManager.injest:', err);
        console.error('Error stack:', err.stack);
        console.error('Message data:', JSON.stringify(message, null, 2));
        throw err;
      }
    } else if (responseType === 'Feedback') {
      console.log('call FeedbackManager.injest');
      try {
        canVote = await FeedbackManager.injest(message);
        console.log('retrieved canVote', canVote);
        await ResponseManager.injest(message);
      } catch (err) {
        console.error('Error in FeedbackManager.injest:', err);
        console.error('Error stack:', err.stack);
        throw err;
      }
    }
    // Return value for Feedback/Vote
    // If you want to return something, you can return { voterId: data.voterId };
  }
  console.log('return canVote', canVote);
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

const getMonthlyLimit = (planLimit) => {
  // Check if this plan includes the bonus by checking remainder
  const freeTrialResponses = 150;
  const hasBonus = (planLimit - freeTrialResponses) % 12 === 0;
  if (!hasBonus) {
    // No bonus - just divide by 12
    return Math.ceil(planLimit / 12);
  }

  // Has bonus - subtract bonus, divide by 12, add bonus back
  const baseYearlyResponses = planLimit - freeTrialResponses;
  return Math.ceil(baseYearlyResponses / 12) + freeTrialResponses;
};

/**
 * Gets the number of responses received in the current billing period.
 * If plan started on Jan 10th:
 * - On March 5th: counts Feb 10th to March 10th
 * - On March 15th: counts March 10th to April 10th
 *
 * @param {number} userId - The ID of the poll creator
 * @returns {Promise<number>} The number of responses in current period
 */
const getMonthlyResponseCount = async (userId, planActivatingDate) => {
  try {
    // Get all polls created by this user
    const userPolls = await WebPoll.findAll({
      where: {
        userId: +userId,
      },
    });

    if (!userPolls || userPolls.length === 0) {
      console.log('No polls found for user');
      return 0;
    }


    // Calculate current billing period
    const planStartDate = new Date(planActivatingDate);
    const today = new Date();

    // Calculate how many months have passed since plan start
    const monthsDiff =
      (today.getFullYear() - planStartDate.getFullYear()) * 12 +
      (today.getMonth() - planStartDate.getMonth());

    // Set period dates using UTC to match database timestamps
    const currentPeriodStart = new Date(
      Date.UTC(
        planStartDate.getUTCFullYear(),
        planStartDate.getUTCMonth() + monthsDiff,
        planStartDate.getUTCDate(),
        0,
        0,
        0,
        0,
      ),
    );

    // If we haven't reached the start day this month, use previous period
    if (today.getUTCDate() < planStartDate.getUTCDate()) {
      currentPeriodStart.setUTCMonth(currentPeriodStart.getUTCMonth() - 1);
    }

    const currentPeriodEnd = new Date(
      Date.UTC(
        currentPeriodStart.getUTCFullYear(),
        currentPeriodStart.getUTCMonth() + 1,
        currentPeriodStart.getUTCDate(),
        23,
        59,
        59,
        999,
      ),
    );

    const pollIds = userPolls.map((p) => p.pollId);

    // Get all votes for these polls in the current period
    const votes = await PollVoter.findAll({
      where: {
        pollId: {
          [Op.in]: pollIds,
        },
        dateTime: {
          [Op.between]: [currentPeriodStart, currentPeriodEnd],
        },
      },
      raw: true,
    });


    return votes.length;
  } catch (e) {
    console.error('Error getting monthly count:', e);
    throw e;
  }
};

async function checkResponseCount({ userInfo }) {
  const monthlyLimit =
    userInfo.planLengthName === 'year' ? getMonthlyLimit(userInfo.planLimit) : userInfo.planLimit;
  const monthlyResponseCount = await getMonthlyResponseCount(
    userInfo.userId,
    userInfo.planActivatingDate,
  );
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
  console.log("executing getUserInfo")
  if (data.userId) {
    console.log("call getUserInfoByUserId")
    return await getUserInfoByUserId(data.userId);
  } else if (data.accountId) {
    console.log("call getUserInfoByPhoneNumber")
    return await getUserInfoByPhoneNumber(data.accountId, isUsaNumber);
  } else {
    console.log("returning null")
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
  console.log('executing getUserInfoByPhoneNumber', phoneNumber, isUsaNumber);
  try {
    console.log('call User.findOne with phoneNumber', phoneNumber);
    let user = await User.findOne({
      where: {
        phoneNumber: +phoneNumber,
      },
    });

    if (!user && isUsaNumber) {
      console.log('call User.findOne with phoneNumber', phoneNumber.substring(1));
      user = await User.findOne({
        where: {
          phoneNumber: +(phoneNumber.substring(1)),
        },
      });
    }

    if (!user) {
      console.log('returning null');
      return null;
    } else {
      console.log('returning user', user);
      return user.get({ plain: true });
    }
  } catch (err) {
    console.error('Error in getUserInfoByPhoneNumber:', err);
    return null;
  }
}

export { publishToSNS, checkResponseCount };
