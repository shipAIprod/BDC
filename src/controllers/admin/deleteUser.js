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


const tableInfo = {
  AnalyticsOptionSource: {
    text: 'Could not delete user\'s polls from analytics',
    tableName: 'analytics-option-source',
  },
  WebPolls: {
    text: 'Could not delete user\'s polls from web polls',
    tableName: 'web-poll',
  },
  ActivePolls: {
    text: 'Could not delete active polls:',
    tableName: 'active-poll-ids',
  },
  DDBPolls: {
    text: 'Cannot delete user\'s active poll',
    tableName: 'poll',
  },
};

export const deleteFromMediumTokens = userId => MediumToken.destroy({ where: { userId } }); // works

// export const deleteFromUserTours = userId => Tour.destroy({ where: { userId } });

export const deleteFromEndpointSettings = userId => EndpointSetting.destroy({ where: { userId } }); // works

export const deleteFromPaymentLogs = userId => PaymentLog.destroy({ where: { userId } }); // works

export const deleteFromPasswordResets = userId => PasswordReset.destroy({ where: { userId } }); // works

export const deleteFromOnAirSchedules = userId => OnAirSchedule.destroy({ where: { userId } }); // works

export const deleteFromNotifications = userId => UserNotification.destroy({ where: { userId } }); // works

export const deleteFromUserSettings = userId => UserSettings.destroy({ where: { userId } }); // works

export const deleteFromUserGroups = userId => UserGroup.destroy({ where: { userId } }); // works

export const deleteFromUser = userId => User.destroy({ where: { userId } }); // works

export const deleteFromPresentationPageLink = (userPolls) => { // works
  const deletions = userPolls.map(poll => PresentationPageLink.destroy({ where: { pollId: +poll } }).catch());
  return Promise.all(deletions);
};

export const deleteFromPollSettings = (userPolls) => { // works
  const deletions = userPolls.map(poll => PollSetting.destroy({ where: { pollId: +poll } }));
  return Promise.all(deletions);
};

export const getQuestions = (userPolls) => { // works
  const questions = userPolls.map(poll => PollQuestion.findOne({ where: { pollId: +poll }, raw: true }));
  return Promise.all(questions);
};

// TODO: remove questions

export const deleteQuestions = async (polls) => { // works
  const deletions = polls.map(poll => PollQuestion.destroy({ where: { pollId: +poll } }));
  return Promise.all(deletions);
};

export const deletePollQuestionsOptions = async (polls) => { // works
  const questions = await getQuestions(polls);
  const deletions = questions.map(question => PollOption.destroy({ where: { questionId: +question.id } }));
  return Promise.all(deletions);
};

export const deleteFromPolls = userId => Poll.destroy({ where: { userId } }); // works

export const getPollsIds = (userId) => {
  return Poll.findAll({ where: { userId } })
    .then(polls => polls.map(poll => poll.id));
};

const deleteByPollId = (deleteInfo, key) => {
  const params = {
    TableName: deleteInfo.tableName,
    Key: key,
  };

  return connection.delete(params).promise();
};

const deleteFromAnalyticsOptionSource = (userPolls) => {
  const deleteInfo = tableInfo.AnalyticsOptionSource;
  const deletions = userPolls.map(poll => deleteByPollId(deleteInfo, +poll));
  return Promise.all(deletions);
};

const deleteFromWebPolls = (userPolls) => {
  const deleteInfo = tableInfo.WebPolls;
  const deletions = userPolls.map(poll => deleteByPollId(deleteInfo, +poll));
  return Promise.all(deletions);
};

export const deletePollInfoConcurrently = (userPolls) => {
  const operations = [deleteFromPresentationPageLink, deleteFromPollSettings, deletePollQuestionsOptions, deleteQuestions]; // deleteFromAnalyticsOptionSource, deleteFromWebPolls]; // 1 works, 2 works
  const deletions = operations.map(operation => operation(userPolls));
  return Promise.all(deletions);
};

export const deletePollInformation = async (userId) => {
  const userPolls = await Poll
    .findAll({ where: { userId }, raw: true })
    .map(poll => poll.id); // works

  const result = await deletePollInfoConcurrently(userPolls);

  return result;
};

// delete from DDB

const deleteFromActivePollIds = (activePolls) => {
  const deleteInfo = tableInfo.ActivePolls;
  const deletions = activePolls.map(id => deleteByPollId(deleteInfo, { pollId: +id }));
  return Promise.all(deletions);
};

const deleteActiveTwitterPoll = (data) => {
  const deletions = data.Items.map((item) => {
    const params = {
      TableName: 'active-twitter-polls',
      IndexName: 'pollId-index',
      ProjectionExpression: 'pollId, hashtag',
      KeyConditionExpression: 'pollId = :pollId',
      ExpressionAttributeValues: {
        ':pollId': +item.pollId,
      },
    };

    return connection.query(params).promise()
      .then(({ Items: polls}) => {
        return polls.map((poll) => {
          const query = {
            TableName: 'active-twitter-polls',
            Key: { hashtag: poll.hashtag },
          };

          return connection.delete(query).promise();
        });
      });
  });

  return Promise.all(deletions);
};

const deleteFromDDBPolls = (activePolls) => {
  const deleteInfo = tableInfo.DDBPolls;
  const deletions = activePolls.map(id => deleteByPollId(deleteInfo, { pollId: +id }));
  return Promise.all(deletions);
};

const deleteActivePollInfoConcurrently = (activePolls) => {
  const operations = [deleteFromActivePollIds, deleteActiveTwitterPoll, deleteFromDDBPolls];
  const deletions = operations.map(operation => operation(activePolls));
  return Promise.all(deletions);
};

export const deleteActivePollFromDDB = (userId) => {
  const params = {
    TableName: 'active-poll-ids',
    IndexName: 'user-id',
    ProjectionExpression: 'pollId, userId',
    KeyConditionExpression: 'userId = :userId',
    ExpressionAttributeValues: {
      ':userId': +userId,
    },
  };

  return connection.query(params).promise()
    .then(data => data.Items.map(item => item.pollId))
    .then(data => deleteActivePollInfoConcurrently(data));
};

export const deleteUserFeedback = (feedbackIds) => {
  const deletions = feedbackIds.map((id) => {
    const query = {
      TableName: 'feedback',
      Key: {
        feedbackId: +id,
      },
    };
    return connection
      .delete(query)
      .promise();
  });

  return Promise.all(deletions);
};

export const findAndDeleteFromFeedback = async (userId) => {
  const { Items } = await connection
    .scan({
      TableName: 'feedback',
      IndexName: 'userId-starredTimeStamp-index',
      ProjectionExpression: 'feedbackId, userId',
    })
    .promise();

  const userFeedbacks = Items
    .filter(feedback => feedback.userId === userId)
    .map(feedback => feedback.feedbackId);

  const result = await deleteUserFeedback(userFeedbacks);

  return result;
};

export const deleteFromUserInfo = (userId) => {
  const query = {
    TableName: 'user-info',
    Key: {
      userId: +userId,
    },
  };
  return connection
    .delete(query)
    .promise();
};
