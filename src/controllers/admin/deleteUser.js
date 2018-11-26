import connection from '../../modules/DDBConnection';
import getPoll from '../../controllers/poll/getPoll';
import MediumToken from '../../models/medium_token';
import OnAirSchedule from '../../models/on_air_schedule';
import PasswordReset from '../../models/password_reset';
import PaymentLog from '../../models/payment_log';
import PollOption from '../../models/poll_option';
import PresentationPageLink from '../../models/poll_presentation_link';
import PollQuestion from '../../models/poll_question';
import PollSetting from '../../models/poll_settings';
import Poll from '../../models/poll';
// import Tour from '../../models/tour'; // add tour when ready to merge with master
import UserGroup from '../../models/user_group';
import UserNotification from '../../models/user_notifications';
import UserSettings from '../../models/user_settings';
import UserTemplate from '../../models/user_template';
import UserAsset from '../../models/user_asset';
import User from '../../models/user';
import EndpointSetting from '../../models/endpoint_setting';

export const deleteFromMediumTokens = userId => MediumToken.destroy({ where: { userId } }).catch();

// export const deleteFromUserTours = userId => Tour.destroy({ where: { userId } });

export const deleteFromEndpointSettings = userId => EndpointSetting.destroy({ where: { userId } }).catch();

export const deleteFromPaymentLogs = userId => PaymentLog.destroy({ where: { userId } }).catch();

export const deleteFromPasswordResets = userId => PasswordReset.destroy({ where: { userId } }).catch();

export const deleteFromOnAirSchedules = userId => OnAirSchedule.destroy({ where: { userId } }).catch();

export const deleteFromNotifications = userId => UserNotification.destroy({ where: { userId } }).catch();

export const deleteFromUserSettings = userId => UserSettings.destroy({ where: { userId } }).catch();

export const deleteFromUserGroups = userId => UserGroup.destroy({ where: { userId } }).catch();

export const deleteFromUserTemplates = userId => UserTemplate.destroy({ where: { userId } }).catch();

export const deleteFromUserAssets = userId => UserAsset.destroy({ where: { userId } }).catch();

export const deleteFromUser = userId => User.destroy({ where: { userId } }).catch();

export const deleteFromPolls = userId => Poll.destroy({ where: { userId } }).catch();

const deleteFromPresentationPageLink = pollIds => PresentationPageLink.destroy({ where: { pollId: pollIds } }).catch();

const deleteFromPollSettings = pollIds => PollSetting.destroy({ where: { pollId: pollIds } }).catch();

const getQuestions = pollIds => PollQuestion.findAll({ where: { pollId: pollIds }, raw: true }).catch();
const getOptions = questionIds => PollOption.findAll({ where : { questionId: questionIds }, raw: true }).catch();

const deleteQuestions = pollIds => PollQuestion.destroy({ where: { pollId: pollIds } }).catch();

const deletePollQuestionsOptions = async (polls) => {
  let questionIds = await getQuestions(polls);
  questionIds = questionIds.map(({ id }) => id);
  return PollOption.destroy({ where: { questionId: questionIds } }).catch();
};

// TODO: Finish this, code currently pointing to 'deleteFromDynamoDb'
const DDBHelper = (() => {
  const remove = (table, condition) => {
    return connection.delete({
      TableName: table,
      Key: condition,
    }).promise().catch();
  };

  const many = async (operations) => {
    const maxRequests = process.env.DDB_THROUGHPUT;
    let requests = operations.splice(0, maxRequests);
    if(requests.length) {
      await Promise.all(requests);
    }
    operations.length && setTimeout(() => {
      many(operations);
    }, 1000);
  };

  return {
    remove,
    many
  }
})();

export const deleteOptionPoints = async (pollIds) => {
  let ids = await getQuestions(polls);
  ids = ids.map(({ id }) => id);
  ids = await getOptions(ids);
  ids = ids.map(({ id }) => id);
  const deletions = ids.map((optionId) => deleteFromDynamoDb('feedback', { optionId }));
  return Promise.all(deletions);
};

export const deleteUserInfo = (userId) => {
  const condition = { userId };
  return deleteFromDynamoDb('user-info', condition);
};

// TODO: This should be called only on the active poll
const deleteActivePollIds = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('active-poll-ids', condition);
  });
  return Promise.all(deletions);
};

// TODO: This should be called only on the active poll
const deleteActiveTwitterPollIds = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('active-twitter-polls', condition);
  });
  return Promise.all(deletions);
};

// TODO: This will be too many concurrent calls
const deleteFeedback = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('feedback', condition);
  });
  return Promise.all(deletions);
};

// TODO: This will be too many concurrent calls
const deletePoll = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('poll', condition);
  });
  return Promise.all(deletions);
};

// TODO: This will be too many concurrent calls
const deleteWebPoll = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('web-poll', condition);
  });
  return Promise.all(deletions);
};

// TODO: This will be too many concurrent calls
const deleteAnalyticsOptionSource = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('analytics-option-source', condition);
  });
  return Promise.all(deletions);
};

const deletePollInfoConcurrently = (userPolls) => {
  const operations = [
    deleteFromPresentationPageLink,
    deleteFromPollSettings,
    deletePollQuestionsOptions,
    deleteQuestions,
    deleteAnalyticsOptionSource,
    deleteWebPoll,
    deletePoll,
    deleteFeedback,
    deleteActiveTwitterPollIds,
    deleteActivePollIds,
  ];
  const deletions = operations.map(operation => operation(userPolls));
  return Promise.all(deletions);
};

export const getUserPollIds = async (userId) => await Poll
    .findAll({ where: { userId }, raw: true })
    .map(poll => poll.id);

export const getActivePoll = async (userId) => await Poll
    .findOne({ where: { isActive: true, userId }, raw: true })
    .map(poll => poll.id);

export const deletePollInformation = async (userId) => {
  const userPolls = await getUserPollIds(userId);
  const result = await deletePollInfoConcurrently(userPolls);
  return result;
};
