import { isNaN } from 'lodash';
import * as Sentry from '@sentry/node';
import Clients from '../helpers/clients';
import Feedback from '../models/feedback';
import Cache from '../helpers/cache';
import utils from '../helpers/utils';
import common from '../helpers/common';
const { isProfane, isAnonymous: _isAnonymous } = common;

const DDBBatchLimit = 25;
const feedbacks = [];
const pollFeedback = {};
const userFeedback = {};

const batchPut = async () => {
  if (!feedbacks.length) return;
  const batches = [];
  while (feedbacks.length) {
    batches.push(feedbacks.splice(0, DDBBatchLimit));
  }
  await executePut(batches);
};

/**
 * @param {Array<Array<*>>} batches
 * @returns {Promise<*>}
 */
const executePut = async (batches) => {
  for (const batch of batches) {
    try {
      // Convert DynamoDB PutRequest format to plain objects for Sequelize
      const items = batch.map((item) => item.PutRequest.Item);
      await Feedback.bulkCreate(items, {
        updateOnDuplicate: [
          'message',
          'receivedTimeStamp',
          'state',
          'isAnonymous',
          'source',
          'authorName',
          'authorEmail',
          'type',
          'voteCount',
        ],
      });
    } catch (err) {
      console.log('Execute put error:', err);
      Sentry.captureException(err);
    }
  }
};

const onTick = async () => {
  await batchPut();
  await notifyClients();
};

const notifyClients = async () => {
  for (const pollId of Object.keys(pollFeedback)) {
    await broadcastPoll(pollId);
    delete pollFeedback[pollId];
  }
  for (const accountName of Object.keys(userFeedback)) {
    await broadcastUser(accountName);
    delete userFeedback[accountName];
  }
};

/**
 * @param {Number} pollId
 * @returns {Promise<void>}
 */
const broadcastPoll = async (pollId) => {
  if (pollId !== -1) {
    await Clients.broadcast('poll', pollId, 'feedback', {
      delta: true,
      set: pollFeedback[pollId],
    });
  }
};

/**
 * @param {String} accountName
 * @returns {Promise<void>}
 */
const broadcastUser = async (accountName) => {
  await Clients.broadcast('user', accountName, 'feedback', {
    delta: true,
    set: userFeedback[accountName],
  });
};

/**
 * @param {Object} feedbackInfo
 * @param {Number} feedbackInfo.accountId
 * @param {Number} feedbackInfo.userId
 * @param {Number} feedbackInfo.pollId
 * @param {String} feedbackInfo.accountIdType
 * @param {String} feedbackInfo.voterId
 * @param {String} feedbackInfo.source
 * @param {String} feedbackInfo.feedback
 * @param {String} feedbackInfo.accountName
 * @param {*} feedbackInfo.parentFeedbackId
 * @param {String} feedbackInfo.authorName
 * @param {String} feedbackInfo.authorEmail
 * @param {String} feedbackInfo.feedbackType
 * @param {Number} feedbackInfo.voteCount
 * @returns
 */
const processFeedback = async (feedbackInfo) => {
  const {
    accountId: _accountId,
    userId: _userId,
    pollId: _pollId,
    accountIdType,
    voterId,
    source,
    feedback,
    accountName,
    parentFeedbackId,
    authorName,
    authorEmail,
    feedbackType,
    voteCount,
  } = feedbackInfo;

  const pollId = _pollId;
  const userId = +_userId;
  const accountId = +_accountId;

  if (
    isNaN(accountId) ||
    isNaN(+userId) ||
    isNaN(+pollId) ||
    !accountIdType ||
    !voterId ||
    !source ||
    !feedback
  ) {
    console.log('Feedback message missing properties');
    return;
  }

  const feedbackId = utils.uuidv4();
  const timeReceived = Date.now();

  const item = parentFeedbackId
    ? {
        feedbackId,
        parentFeedbackId,
        accountId,
        message: feedback,
        receivedTimeStamp: timeReceived,
      }
    : {
        feedbackId,
        userId,
        accountId,
        accountIdType: accountIdType,
        pollId,
        author: voterId,
        receivedTimeStamp: timeReceived,
        state: (await isProfane(feedbackInfo)) ? 'profane' : 'unread',
        isAnonymous: (await _isAnonymous(feedbackInfo)) ? 1 : 0,
        source,
        message: feedback,
        authorName: authorName || '',
        authorEmail: authorEmail || '',
        type: feedbackType || '',
        voteCount: voteCount || 0,
      };

  feedbacks.push({
    PutRequest: {
      Item: item,
    },
  });

  !pollFeedback[pollId] && (pollFeedback[pollId] = []);
  accountName && !userFeedback[accountName] && (userFeedback[accountName] = []);

  feedbackInfo.pollId !== -1 &&
    pollFeedback[pollId].push({
      feedbackId,
      pollId,
      receivedTimeStamp: timeReceived,
      author: voterId,
      authorName: authorName || '',
      state: (await isProfane(feedbackInfo)) ? 'profane' : 'unread',
      isAnonymous: (await _isAnonymous(feedbackInfo)) ? 1 : 0,
      source,
      message: feedback,
    });

  accountName &&
    userFeedback[accountName].push({
      action: parentFeedbackId ? 'reply' : 'submit',
      feedbackId,
      receivedTimeStamp: timeReceived,
      author: voterId,
      authorName: authorName || '',
      parentFeedbackId,
      state: (await isProfane(feedbackInfo)) ? 'profane' : 'unread',
      isAnonymous: (await _isAnonymous(feedbackInfo)) ? 1 : 0,
      message: feedback,
    });
};

const injest = async (inputData) => {
  console.log(`${new Date()}: Feedback injest: [${JSON.stringify(inputData)}]`);
  const canVote = await Cache.canVoteOnPoll(inputData);
  console.log('🚀 ~ injest ~ canVote:', canVote);
  if (!canVote) return canVote;
  await processFeedback(inputData);
  await onTick();
  return canVote;
};

export default {
  onTick,
  injest,
};
