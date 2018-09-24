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
// import Tour from '../../models/tour'; // add tour when ready to merge with master
import UserGroup from '../../models/user_group';
import UserNotification from '../../models/user_notifications';
import UserSettings from '../../models/user_settings';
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

export const deleteFromUser = userId => User.destroy({ where: { userId } }).catch(); // check this

export const deleteFromPolls = userId => Poll.destroy({ where: { userId } }).catch();

const deleteFromPresentationPageLink = (userPolls) => {
  const deletions = userPolls.map(poll => PresentationPageLink.destroy({ where: { pollId: +poll } }).catch());
  return Promise.all(deletions);
};

const deleteFromPollSettings = (userPolls) => {
  const deletions = userPolls.map(poll => PollSetting.destroy({ where: { pollId: +poll } }).catch());
  return Promise.all(deletions);
};

const getQuestions = (userPolls) => {
  const questions = userPolls.map(poll => PollQuestion.findOne({ where: { pollId: +poll }, raw: true }).catch());
  return Promise.all(questions);
};

const deleteQuestions = async (polls) => {
  const deletions = polls.map(poll => PollQuestion.destroy({ where: { pollId: +poll } }).catch());
  return Promise.all(deletions);
};

const deletePollQuestionsOptions = async (polls) => {
  const questions = await getQuestions(polls);
  const deletions = questions.map(({ id }) => PollOption.destroy({ where: { questionId: +id } }).catch());
  return Promise.all(deletions);
};

const deleteFromDynamoDb = (table, condition) => {
  const params = {
    TableName: table,
    Key: condition,
  };
  return connection.delete(params).promise().catch();
};

export const deleteUserInfo = (userId) => {
  const condition = { userId };
  return deleteFromDynamoDb('user-info', condition);
};

const deleteActivePollIds = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('active-poll-ids', condition);
  });
  return Promise.all(deletions);
};

const deleteActiveTwitterPollIds = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('active-twitter-polls', condition);
  });
  return Promise.all(deletions);
};

const deleteFeedback = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('feedback', condition);
  });
  return Promise.all(deletions);
};

const deletePoll = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('poll', condition);
  });
  return Promise.all(deletions);
};

const deleteWebPoll = (pollIds) => {
  const deletions = pollIds.map((pollId) => {
    const condition = { pollId };
    return deleteFromDynamoDb('web-poll', condition);
  });
  return Promise.all(deletions);
};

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

export const deletePollInformation = async (userId) => {
  const userPolls = await Poll
    .findAll({ where: { userId }, raw: true })
    .map(poll => poll.id);

  const result = await deletePollInfoConcurrently(userPolls);

  return result;
};
