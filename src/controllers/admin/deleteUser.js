import connection from '../../modules/DDBConnection';
import MediumToken from '../../models/medium_token';
import OnAirSchedule from '../../models/on_air_schedule';
import PasswordReset from '../../models/password_reset';
import PaymentLog from '../../models/payment_log';
import PollOption from '../../models/poll_option';
import PresentationPageLink from '../../models/poll_presentation_link';
import PollQuestion from '../../models/poll_question';
import PollSetting from '../../models/poll_settings';
import Poll from '../../models/poll';
import UserGroup from '../../models/user_group';
import UserNotification from '../../models/user_notifications';
import UserSettings from '../../models/user_settings';
import UserTemplate from '../../models/user_template';
import UserAsset from '../../models/user_asset';
import AppsumoCode from '../../models/appsumo_code';
import User from '../../models/user';
import EndpointSetting from '../../models/endpoint_setting';
import Invite from '../../models/invite';
import TwilioController from '../../controllers/twilio/controller';
import * as EmailController from '../../api/email/email.controller';
import * as MessagingService from '../../controllers/twilio/messagingService';
import PossibleEventCode from '../../models/possible_event_code';
import UserFeature from '../../models/user_feature';
import UserFeatureProperties from '../../models/user_features_properties';
import BallotError from '../../lib/errors/BallotError';

// import Tour from '../../models/tour'; // add tour when ready to merge with master
const { Op } = require('sequelize');

const getUserPollIds = async (userId) => await Poll
  .findAll({ where: { userId }, raw: true }).catch()
  .map(poll => poll.id);

const getFeatureIds = async (userId) => await UserFeature
    .findAll({ where: { userId }, raw: true }).catch()
    .map(feature => feature.id);
const getActivePoll = async (userId) => await Poll.findOne({ where: { isActive: true, isDeleted: false, userId }, raw: true }).catch();
const getQuestions = async (pollIds) => await PollQuestion.findAll({ where: { pollId: pollIds }, raw: true }).catch();
const getOptions = async (questionIds) => await PollOption.findAll({ where: { questionId: questionIds }, raw: true }).catch();
const getUserInfo = async (userId) => await User.findOne({ where: { userId }, include: [ UserSettings ], raw: true }).catch();

// const deleteFromUserTours = userId => Tour.destroy({ where: { userId } });

const deleteFromMediumTokens = userId => MediumToken.destroy({ where: { userId } }).catch();

const deleteFromEndpointSettings = userId => EndpointSetting.destroy({ where: { userId } }).catch();

const deleteFromPaymentLogs = userId => PaymentLog.destroy({ where: { userId } }).catch();

const deleteFromPasswordResets = userId => PasswordReset.destroy({ where: { userId } }).catch();

const deleteFromOnAirSchedules = userId => OnAirSchedule.destroy({ where: { userId } }).catch();

const deleteFromNotifications = userId => UserNotification.destroy({ where: { userId } }).catch();

const deleteFromUserSettings = userId => UserSettings.destroy({ where: { userId } }).catch();

const deleteFromUserGroups = userId => UserGroup.destroy({ where: { userId } }).catch();

const deleteFromUserFeatures = userId => UserFeature.destroy({ where: { userId } }).catch();

const deleteFromUserFeaturesProperties = featureIds => UserFeatureProperties.destroy({ where: { userFeatureId: { [Op.in]: featureIds } } }).catch();

const deleteFromUserTemplates = userId => UserTemplate.destroy({ where: { userId } }).catch();

const deleteFromUserAssets = userId => UserAsset.destroy({ where: { userId } }).catch();

const deleteFromAuthUser = userId => User.destroy({ where: { userId } }).catch();

const deleteFromPolls = userId => Poll.destroy({ where: { userId } }).catch();

const deleteFromInvites = userId => Invite.destroy({
  where: {
    [Op.or]: [
      {
        invitedUserId: userId
      },
      {
        userId
      }
    ]
  }
})
.catch();

const clearFromAppSumoCodes = userId => AppsumoCode.update({ redeemingUserId: null }, { where: { redeemingUserId: userId } }).catch();

const deleteFromPresentationPageLink = pollIds => PresentationPageLink.destroy({ where: { pollId: pollIds } }).catch();

const deleteFromPollSettings = pollIds => PollSetting.destroy({ where: { pollId: pollIds } }).catch();

const deleteQuestions = pollIds => PollQuestion.destroy({ where: { pollId: pollIds } }).catch();

const deletePollQuestionsOptions = async (pollIds) => {
  const questionIds = (await getQuestions(pollIds)).map(({ id }) => id);
  return PollOption.destroy({ where: { questionId: questionIds } }).catch();
};

const DDBDeleteHelper = (() => {
  const requests = {};

  const newTable = (tableName) => {
    requests[tableName] = [];
  };

  const addRequest = (tableName, Key) => {
    if (!requests[tableName]) {
      newTable(tableName);
    }
    requests[tableName].push({
      DeleteRequest: {
        Key
      }
    });
  };

  const getBatches = () => {
    const maxRequests = process.env.DDB_THROUGHPUT > 25 ? 25 : process.env.DDB_THROUGHPUT;
    const batches = [];
    for (let tableName in requests) {
      while (requests[tableName].length) {
        batches.push({
          RequestItems: {
            [tableName]: requests[tableName].splice(0, maxRequests)
          }
        });
      }
    }
    return batches;
  };

  const execute = () => {
    const batches = getBatches();
    const loopT = setInterval(async () => {
      if(!batches.length) {
        return clearInterval(loopT);
      }
      const result = await connection.batchWrite(batches.pop()).promise().catch();
    }, 1000);
  };

  return {
    add: addRequest,
    remove: execute,
    _show: () => console.log('DDBDeleteHelper batches', JSON.stringify(getBatches()))
  }
})();

const DDBGetHelper = (() => {
  const get = async (params) => {
    return await connection.query(params).promise().catch();
  };

  const query = async (params, cb) => {
    const data = await get(params);
    cb(data && data.Items ? data.Items : []);
    if (data.LastEvaluatedKey) {
      params.ExclusiveStartKey = data.LastEvaluatedKey;
      await query(params, cb);
    }
  };

  const collect = (paramSets, keyName, cb) => {
    let keys = [];
    const maxRequests = process.env.DDB_THROUGHPUT;
    let paramIndex = 0;
    const extractKeys = (data) => {
      if (!data) return;
      keys = [...keys, ...data.map(({
        [keyName]: keyValue }) => keyValue)];
    };

    const loopT = setInterval(async () => {
      for (let i = 0; i < maxRequests && (paramIndex !== paramSets.length); ++i) {
        await query(paramSets[paramIndex++], extractKeys);
      }
      if (paramIndex === paramSets.length) {
        clearInterval(loopT);
        cb(keys);
      }
    }, 1000);
  };

  return {
    collect
  };
})();


const getFeedbackIds = (pollIds, cb) => {
  const paramSets = pollIds.map(pollId => ({
    TableName: 'feedback',
    IndexName: "pollId-receivedTimeStamp-index",
    KeyConditionExpression: "pollId = :pollId",
    ExpressionAttributeValues: {
      ":pollId": pollId,
    }
  }));
  DDBGetHelper.collect(paramSets, 'feedbackId', cb);
};

const getHashtags = (pollIds, cb) => {
  const paramSets = pollIds.map(pollId => ({
    TableName: 'active-twitter-polls',
    IndexName: "pollId-index",
    KeyConditionExpression: "pollId = :pollId",
    ExpressionAttributeValues: {
      ":pollId": pollId,
    }
  }));
  DDBGetHelper.collect(paramSets, 'hashtag', cb);
};

const deleteActiveTwitterPollIds = (pollId) => {
  return new Promise((resolve, reject) => {
    getHashtags([pollId], (hashtags) => hashtags.map((hashtag) => DDBDeleteHelper.add('active-twitter-polls', {hashtag})) && resolve());
  });
};

const deleteFeedback = (pollIds) => {
  return new Promise((resolve, reject) => {
    getFeedbackIds(pollIds, (feedbackIds) => feedbackIds.map((feedbackId) => DDBDeleteHelper.add('feedback', {feedbackId})) && resolve());
  });
};

const deleteOptionPoints = async (pollIds) => {
  let ids = (await getQuestions(pollIds)).map(({ id }) => id);
  ids = (await getOptions(ids)).map(({ id }) => id);
  ids.map((optionId) => DDBDeleteHelper.add('option-points', {optionId}));
};

const deleteUserInfo = (userId) => {
  DDBDeleteHelper.add('user-info', {userId});
};

const deleteActivePollIds = (pollId) => {
  DDBDeleteHelper.add('active-poll-ids', {pollId});
};

const deletePoll = (pollIds) => {
  pollIds.map((pollId) => DDBDeleteHelper.add('poll', {pollId}));
};

const deleteWebPoll = (pollIds) => {
  pollIds.map((pollId) => DDBDeleteHelper.add('web-poll', {pollId}));
};

const deleteAnalyticsOptionSource = (pollIds) => {
  pollIds.map((pollId) => DDBDeleteHelper.add('analytics-option-source', {pollId}));
};

const deleteFromDDB = async (userId, pollIds) => {
  const activePoll = await getActivePoll(userId);
  await deleteFeedback(pollIds);
  if(activePoll && activePoll.id) {
    await deleteActiveTwitterPollIds(activePoll.id);
    deleteActivePollIds(activePoll.id);
  }
  await deleteOptionPoints(pollIds);
  deleteAnalyticsOptionSource(pollIds);
  deleteWebPoll(pollIds);
  deletePoll(pollIds);
  deleteUserInfo(userId);
  //DDBDeleteHelper._show(); // TODO: For Debugging
  DDBDeleteHelper.remove();
};

const deleteFromIndependentTables = (userId, pollIds) =>
  Promise.all([
    deleteFromMediumTokens(userId),
    deleteFromEndpointSettings(userId),
    deleteFromPaymentLogs(userId),
    deleteFromPasswordResets(userId),
    deleteFromOnAirSchedules(userId),
    deleteFromNotifications(userId),
    deleteFromUserSettings(userId),
    deleteFromUserGroups(userId),
    deleteFromUserTemplates(userId),
    deleteFromUserAssets(userId),
    deletePollQuestionsOptions(pollIds),
    deleteFromPresentationPageLink(pollIds),
    deleteFromPollSettings(pollIds),
    deleteFromInvites(userId),
    clearFromAppSumoCodes(userId)
  ]);

const deleteFromCoreTables = (userId) =>
  Promise.all([
    deleteFromPolls(userId),
    deleteFromAuthUser(userId)
  ]);

const notifyTeam = (user) => {
  EmailController.sendEmail({
    subject: `User Deleted ${user.email}`,
    body: `All data for this user has been removed.`,
    email: process.env.supportMail
  }, (err, response) => {
    //
  });
};

const deletePhoneNumbers = (user) => {
  const messagingSid = user['user_setting.messagingSid'];
  const phoneSID = user['user_setting.phoneSID'];
  if (messagingSid) {
    return MessagingService.removeServicePhoneNumbers(messagingSid, null);
  } else if (phoneSID) {
    return TwilioController.removePhoneNumber(phoneSID);
  }
};

const releaseEventCode = (eventCode) =>
  PossibleEventCode.update({ used: null }, { where: { code: eventCode } });

const processDeletion = async (userId) => {
  try {
    const userInfo = await getUserInfo(userId);
    if (userInfo) {
      const pollIds = await getUserPollIds(userId);
      await deletePhoneNumbers(userInfo);
      await deleteFromDDB(userId, pollIds);
      const featureIds = await getFeatureIds(userId);
      await deleteFromIndependentTables(userId, pollIds);
      await deleteFromUserFeaturesProperties(featureIds);
      await deleteFromUserFeatures(userId);
      await deleteQuestions(pollIds);
      await deleteFromCoreTables(userId);
      await releaseEventCode(userInfo.eventCode);
      notifyTeam(userInfo);
    }
  } catch (error) {
    throw new BallotError({
      message: error,
      id: 'DELETE_USER_PROCESS',
      statusCode: 500
    });    
  }
};

export default {
  process: processDeletion
};
