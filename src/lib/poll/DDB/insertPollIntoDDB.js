import User from '../../../models/user';
import View from '../../../models/view';
import connection from '../../../modules/DDBConnection';
import getAccessToken from '../../../controllers/user/getAccessToken';
import TwitterHashtags from './twitterHashtags';
import clients from '../../../api/event/clients';
import { getCountryCallingCode } from 'libphonenumber-js';
import * as userInfoDDBLib from '../../../lib/userInfo';
import BallotError from '../../../lib/errors/BallotError';

/**
 * Insert data into DynamoDB
 * @param poll - this should be full Poll object which includes PollSettings object and Question objects' list
 * which in their turn include Option objects' list
 */
const fbMediumId = 1;
const insertPollDataIntoDDB = async ({ poll, user }) => {
  let countryCode = !user.countryCode ? '1' : getCountryCallingCode(user.countryCode);
  let phoneNumber = !user.phoneNumber ? 0 : +`${countryCode}${user.phoneNumber}`;
  let params = {
    Item: {
      pollId: poll.id,
      userId: user.id,
      textReplyEnabled: user.user_setting && user.user_setting.textReplyEnabled,
      phoneNumber,
      created: Date.now(),
      isActive: true,
      isScheduled: poll.poll_setting.scheduled,
      lastUpdated: Date.now(),
      CMS_ON: !!poll.poll_setting.cmsEnabled,
      TW_ON: !!poll.poll_setting.twitterEnabled,
      FB_ON: !!poll.poll_setting.facebookEnabled,
      generalLimit: poll.poll_setting.generalLimit,
      generalLimitPeriod: poll.poll_setting.generalLimitPeriod,
      WEB_ON: !!poll.poll_setting.WEBVotingEnabled,
      SMS_ON: !!poll.poll_setting.smsEnabled,
      textReply: poll.poll_setting.textReply || 'Thank you for voting. Powered by digitaljoyengage.com',
      question: poll.poll_questions[0].question,
      anonymityEnabled: !!poll.poll_setting.anonymousVoting,
      profanityFilterEnabled: !!poll.poll_setting.profanityFilterEnabled,
      options: [],
      schedule: {},
      type: poll.type,
      whitelistId: poll.poll_setting.whitelistId,
      authenticationMethods: {
        email: poll.poll_setting.authenticationEmail,
        passwordFree: poll.poll_setting.authenticationPasswordFree,
        google: poll.poll_setting.authenticationFacebook,
        facebook: poll.poll_setting.authenticationGoogle,
        microsoft: poll.poll_setting.authenticationMicrosoft
      }
    },
    TableName: 'poll'
  };

  if (poll.poll_setting.facebookEnabled) {
    params.Item.fbPage = poll.poll_setting.fbPage;
    params.Item.fbPost = poll.poll_setting.fbPostId;
    params.Item.fbToken = user.fbAccessToken;
    params.Item.fbType = poll.poll_setting.fbPollingType || 'media';
  }

  let option;
  for (let index in poll.poll_questions[0].poll_options) {
    option = poll.poll_questions[0].poll_options[index];
    params.Item.options.push({
      id: option.id,
      questionId: option.questionId,
      text: option.optionText,
    });
  }

  return await connection.put(params).promise();
};

// TODO: We don't use views right now, disabling this for now
const clearPriorWebPollEndpointSettings = async (playEndpoint) => {
  let params = {
    TableName: 'web-poll',
    KeyConditionExpression: 'playEndpoint = :playEndpoint',
    IndexName: 'play-endpoint',
    ExpressionAttributeValues: {
      ':playEndpoint': playEndpoint
    },
  };

  const data = await connection.query(params).promise();
  if (!data || !data.Items || !data.Items.length || !data.Items[0].pollId) {
    return false;
  }
  params = {
    TableName: 'web-poll',
    Key: {
      'pollId': +data.Items[0].pollId
    },
    UpdateExpression: 'set playEndpoint = :newVal',
    ExpressionAttributeValues: {
      ':newVal': 'null',
    },
    ReturnValues: 'ALL_NEW'
  };
  return await connection.update(params).promise();
};

const insertWebPollIntoDDB = async ({ poll, userData, makePollActive }) => {
  //const playEndpoint = `${userData.views[0].type}/${userData.accountName}/${userData.views[0].name}`;
  //let err = clearPriorWebPollEndpointSettings(playEndpoint)
  //if (err) return err;
  //'playEndpoint': playEndpoint,
  const params = {
    Item: {
      pollId: +poll.id,
      type: poll.type,
      userId: +userData.id,
      questions: [],
      isActive: !!makePollActive,
      stopTimeStamp: poll.stopDate ? (new Date(poll.stopDate)).getTime() : 0,
      templateName: poll.poll_setting.WEBTemplateName || 'nextGen',
      templateType: poll.poll_setting.WEBTemplateType || 'list',
      backgroundName: poll.poll_setting.WEBBackgroundURI || '/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg',
      headerImageURI: poll.poll_setting.WEBHeaderImageURI || null,
      fontId: poll.poll_setting.fontId || 'Open Sans',
      questionTextColor: poll.poll_setting.questionTextColor || '#FFFFFF',
      answerBackgroundColor: poll.poll_setting.answerBackgroundColor || '#FFFFFF',
      answerTextColor: poll.poll_setting.answerTextColor || '#FFFFFF',
      cornerStyle: poll.poll_setting.cornerStyle || 'round',
      isHorizontal: poll.poll_setting.WEBIsHorizontal || false,
      multiSelect: poll.poll_setting.WEBMultiSelect || false,
      fontProvider: poll.poll_setting.fontProvider || 'google',
      onPollClosing: poll.poll_setting.WEBOnPollClosing || 'tuned',
      stayTunedTemplate: poll.poll_setting.stayTunedTemplate || 'spectrum',
      stayTunedBackground: poll.poll_setting.stayTunedBackground || null,
      preloaderEnabled: true,
      votingEnabled: poll.poll_setting.WEBVotingWidget || true,
      storyLinkURL: poll.poll_setting.WEBStoryLinkURL || false,
      storyLinkText: poll.poll_setting.WEBStoryLinkText || false,
      storyLinkImage: poll.poll_setting.WEBStoryLinkImage || false,
      nextLinkButtonTitle: poll.poll_setting.WEBNextLinkButtonTitle || false,
      nextPollId: poll.poll_setting.WEBNextPollId || null,
      nextType: poll.poll_setting.WEBNextType || 'none',
      resultsEnabled: poll.poll_setting.WEBResultsEnabled,
      showCorrectOption: poll.poll_setting.WEBShowCorrectOption,
      canSkip: poll.poll_setting.WEBCanSkip,
      timeLimit: poll.poll_setting.WEBTimeLimit || -1,
      correctOptionId: poll.poll_setting.WEBCorrectOptionId || null,
      correctAnswerText: poll.poll_setting.WEBCorrectAnswerText || null,
      correctOptionPoints: poll.poll_setting.WEBCorrectOptionPoints || false,
      callToActionText: poll.poll_setting.WEBCallToActionText || '',
      callToActionSelectedBackground: poll.poll_setting.WEBCallToActionSelectedBackground || '',
      resultsPageText: poll.poll_setting.WEBResultPageText || false,
      scheduled: !!poll.poll_setting.scheduled,
      scheduledStart: poll.poll_setting.scheduledStart && poll.poll_setting.scheduledStart.toGMTString() || false,
      scheduledStop: poll.poll_setting.scheduledStop && poll.poll_setting.scheduledStop.toGMTString() || false,
      generalLimit: poll.poll_setting.generalLimit || -1,
      generalLimitPeriod: poll.poll_setting.generalLimitPeriod || 'year',
      keywordsEnabled: poll.poll_setting.keywordsEnabled,
      product: poll.poll_setting.product,
      optInText: poll.poll_setting.optInText,
      isOptInEnabled: poll.poll_setting.isOptInEnabled,
      lastModifiedDate: new Date().getTime()
    },
    'TableName': 'web-poll'
  };

  poll.poll_questions.forEach((rawQuestionData) => {
    let questionData = {
      text: rawQuestionData.question,
      description: rawQuestionData.description,
      id: +rawQuestionData.id,
      order: +rawQuestionData.order || 1,
      options: []
    };
    rawQuestionData.poll_options.forEach((rawOptionData) => {
      questionData.options.push({
        text: rawOptionData.optionText,
        image: rawOptionData.optionImage || false,
        optionImageId: rawOptionData.optionImageId || null,
        nextLink: rawOptionData.nextLink || false,
        nextLinkType: rawOptionData.nextLinkType || false,
        id: +rawOptionData.id,
        order: +rawOptionData.order
      });
    });
    params.Item.questions.push(questionData);
  });

  return await connection.put(params).promise();
};

const removeWebPollFromDDB = async (poll) =>
  await connection.delete({
    TableName: 'web-poll',
    Key: {
      'pollId': +poll.id
    }
  }).promise();

const insertPollIdsIntoDDB = async ({ poll, user }) =>
  await connection.put({
    Item: {
      pollId: poll.id,
      userId: user.id,
      TW: !!poll.poll_setting.twitterEnabled,
      FB: !!poll.poll_setting.facebookEnabled,
      WEB: !!poll.poll_setting.WEBVotingEnabled,
      SMS: !!poll.poll_setting.smsEnabled
    },
    TableName: 'active-poll-ids'
  }).promise();

// TODO: Remove
const getUserInfo = async (id) =>
  await User.findOne({
    where: { id: id },
    include: [{
      model: View,
      where: {
        isDeleted: false
      }
    }],
    raw: true
  });

const editPollAttributes = async (poll) =>
  await connection.update({
    TableName: 'poll',
    Key: {
      pollId: poll.id
    },
    UpdateExpression: 'set generalLimit = :generalLimit, generalLimitPeriod = :generalLimitPeriod, textReply = :textReply, whitelistId = :whitelistId, SMS_ON = :smsON', 
    ExpressionAttributeValues: {
      ':generalLimit': poll.poll_setting.generalLimit,
      ':generalLimitPeriod': poll.poll_setting.generalLimitPeriod,
      ':textReply': poll.poll_setting.textReply || 'Thank you for voting. Powered by digitaljoyengage.com',
      ':whitelistId': poll.poll_setting.whitelistId,
      ':smsON': poll.poll_setting.whitelistId ? true : false
    },
    ReturnValues: 'ALL_NEW'
  }).promise();

const editPollCorrectOptionPoints = async (poll) =>
  await connection.update({
    TableName: 'option-points',
    Key: {
      optionId: +poll.poll_setting.WEBCorrectOptionId
    },
    UpdateExpression: 'set points = :points',
    ExpressionAttributeValues: {
      ':points': +poll.poll_setting.WEBCorrectOptionPoints
    }
  }).promise();

const insertPollCorrectOptionPointsIntoDDB = async (poll) => {
  try {
    const {
      WEBCorrectOptionId,
      WEBCorrectOptionPoints
    } = poll.poll_setting;
    const requests = poll.poll_questions[0].poll_options.map((option) =>
      +option.id !== +WEBCorrectOptionId ?
        ({
          DeleteRequest: {
            Key: {
              optionId: option.id
            }
          }
        }) :
        ({
          PutRequest: {
            Item: {
              optionId: +WEBCorrectOptionId,
              points: +WEBCorrectOptionPoints,
              pollId: poll.id
            }
          }
        })
    );
    await connection.batchWrite({
      RequestItems: {
        'option-points': requests
      }
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'INSERT_CORRECT_OPTION_POINTS', statusCode: 500 });
  }
};


const putPollDataIntoDDBForActivePoll = async ({ poll, userData }) =>
  await insertPollDataIntoDDB({
    poll,
    user: userData
  })
  //.then(async () => insertPollIdsIntoDDB(poll))
  .then(async () => {
    await insertPollIdsIntoDDB({
      poll,
      user: userData
    });
    await userInfoDDBLib.setLastActiveTemplate({
      userId: userData.id,
      pollId: poll.id,
      templateName: (poll.poll_setting || {}).WEBTemplateName || 'nextGen'
    });
  })
  .then(async () =>
    (!!poll.poll_setting.WEBVotingEnabled &&
     poll.poll_setting.WEBCorrectOptionId &&
     poll.poll_setting.WEBCorrectOptionPoints) ?
    await insertPollCorrectOptionPointsIntoDDB(poll)
    : null
  );

const putPollDataIntoDDBForInactivePoll = async ({ poll, userData }) =>
  await editPollAttributes(poll)
  .then(async () =>
    (!!poll.poll_setting.WEBVotingEnabled &&
     poll.poll_setting.WEBCorrectOptionId &&
     poll.poll_setting.WEBCorrectOptionPoints) ?
      await insertPollCorrectOptionPointsIntoDDB(poll)
    : null
  )
  .then(async () => insertPollCorrectOptionPointsIntoDDB(poll));

const putPollDataIntoDDB = ({ poll, userData, makePollActive }) =>
  (makePollActive) ?
  putPollDataIntoDDBForActivePoll({ poll, userData })
  : putPollDataIntoDDBForInactivePoll({ poll, userData });

const notifyClients = async ({ poll, userData, makePollActive, isNew }) => {
  var pollData = poll;
  var accountName = userData.accountName;
  if (makePollActive && (!pollData.isActive || isNew)) {
    pollData.isActive = true;
    clients.broadcast('/poll', accountName, 'newActive', pollData);
  }
  pollData.isActive = makePollActive;
  if (!pollData.poll_setting.WEBShowCorrectOption) {
    pollData.poll_setting.WEBCorrectOptionId = null;
    pollData.poll_setting.WEBCorrectAnswerText = null;
  }
  clients.broadcast('/poll', pollData.id, 'change', {
    delta: false,
    set: pollData
  });
  pollData.isActive = !makePollActive;
};

const insertData = async ({ poll, userData, makePollActive, isNew }) => {
  try {
    if (poll.poll_setting.facebookEnabled) {
      userData.fbAccessToken = await getAccessToken(userData.id, fbMediumId);
    }
    if (!!poll.poll_setting.WEBVotingEnabled) {
      await insertWebPollIntoDDB({ poll, userData, makePollActive });
      !!makePollActive &&
      await userInfoDDBLib.setLastActiveTemplate({
        userId: userData.id,
        pollId: poll.id,
        templateName: (poll.poll_setting || {}).WEBTemplateName || 'nextGen'
      });
    } else {
      await removeWebPollFromDDB(poll);
    }

    await TwitterHashtags.update(poll, makePollActive);
    await putPollDataIntoDDB({ poll, userData, makePollActive });
    notifyClients({ poll, userData, makePollActive, isNew });
  } catch (err) {
    throw new BallotError({ id: 'INSERT_DATA_INTO_DDB', message: err });
  }
};

export default insertData;
