import async from 'async';
import User from '../../../models/user';
import View from '../../../models/view';
import connection from '../../../modules/DDBConnection';
import getAccessToken from '../../user/getAccessToken';
import TwitterHashtags from './twitterHashtags';
import clients from '../../../api/event/clients';
import { getCountryCallingCode } from 'libphonenumber-js';

/**
 * Insert data into DynamoDB
 * @param poll - this should be full Poll object which includes PollSettings object and Question objects' list
 * which in their turn include Option objects' list
 */
const fbMediumId = 1;
let insertPollDataIntoDDB = ({poll, user}, callback) => {
  let countryCode = !user.countryCode ? '1' : getCountryCallingCode(user.countryCode);
  let phoneNumber = !user.phoneNumber ? 0 : +`${countryCode}${user.phoneNumber}`;
  let params = {
    Item: {
      pollId: poll.id,
      userId: user.id,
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
      textReply: poll.poll_setting.textReply || 'Thank you for voting. Powered by swiftpolling.com',
      // fb_token: item.fb_token,
      // tw_token: item.tw_token,
      question: poll.poll_questions[0].question,
      options: [],
      schedule: {

      }
    },
    TableName: 'poll'
  };

  if(poll.poll_setting.facebookEnabled) {
    params.Item.fbPage = poll.poll_setting.fbPage;
    params.Item.fbPost= poll.poll_setting.fbPostId;
    params.Item.fbToken= user.fbAccessToken;
    params.Item.fbType= poll.poll_setting.fbPollingType || 'media';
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

  connection.put(params, (err, data) => {
    if (err || !data) {
      console.log("error in putting data into Poll table", err);
      return callback(err || true);
    }
    callback(false);
  });

};

let clearPriorWebPollEndpointSettings = (playEndpoint, callback) => {
  // TODO: We don't use views right now, disabling this for now
  return callback(false);
  let params = {
    TableName: "web-poll",
    KeyConditionExpression: "playEndpoint = :playEndpoint",
    IndexName: "play-endpoint",
    ExpressionAttributeValues: {
      ":playEndpoint": playEndpoint
    },
  };

  connection.query(params, function(err, data) {
    if (err) {
      return callback(err);
    } else if (!data || !data.Items || !data.Items.length ||
        !data.Items[0].pollId) {
      return callback(false);
    }
    params = {
      TableName: "web-poll",
      Key: {
        "pollId": +data.Items[0].pollId
      },
      UpdateExpression: "set playEndpoint = :newVal",
      ExpressionAttributeValues: {
        ':newVal': "null",
      },
      ReturnValues: "ALL_NEW"
    };
    connection.update(params, function(err, data) {
      if (err) {
        return callback(err);
      }
      callback(false);
    });
  });
};

let insertWebPollIntoDDB = ({poll, userData, makePollActive}, callback) => {
  const playEndpoint = `${userData.views[0].type}/${userData.accountName}/${userData.views[0].name}`;
  clearPriorWebPollEndpointSettings(playEndpoint, (err) => {
    if(err) {
      return callback(err);
    }
    const params = {
      Item: {
        "pollId": +poll.id,
        "userId": +userData.id,
        "playEndpoint": playEndpoint,
        "questions": [],
        "isActive": !!makePollActive,
        "templateName": poll.poll_setting.WEBTemplateName || 'general',
        "templateType": poll.poll_setting.WEBTemplateType || 'list',
        "backgroundName": poll.poll_setting.WEBBackgroundURI || '/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg',
        "onPollClosing": poll.poll_setting.WEBOnPollClosing || 'tuned',
        "preloaderEnabled": true,
        "votingEnabled": poll.poll_setting.WEBVotingWidget || true,
        "storyLinkURL": poll.poll_setting.WEBStoryLinkURL || false,
        "storyLinkText": poll.poll_setting.WEBStoryLinkText || false,
        "storyLinkImage": poll.poll_setting.WEBStoryLinkImage || false,
        "nextLinkButtonTitle": poll.poll_setting.WEBNextLinkButtonTitle || false,
        "nextPollId": poll.poll_setting.WEBNextPollId || null,
        "nextType": poll.poll_setting.WEBNextType || 'none',
        "resultsEnabled": poll.poll_setting.WEBResultsEnabled,
        "showCorrectOption": poll.poll_setting.WEBShowCorrectOption,
        "correctOptionId": poll.poll_setting.WEBCorrectOptionId || null,
        "correctAnswerText": poll.poll_setting.WEBCorrectAnswerText || null,
        "correctOptionPoints": poll.poll_setting.WEBCorrectOptionPoints || false,
        "resultsPageText": poll.poll_setting.WEBResultPageText || false,
        "scheduled": !!poll.poll_setting.scheduled,
        "scheduledStart": poll.poll_setting.scheduledStart && poll.poll_setting.scheduledStart.toGMTString() || false,
        "scheduledStop": poll.poll_setting.scheduledStop && poll.poll_setting.scheduledStop.toGMTString() || false,
        "generalLimit": poll.poll_setting.generalLimit || -1,
        "generalLimitPeriod": poll.poll_setting.generalLimitPeriod || 'year',
      },
      "TableName": 'web-poll'
    };

    poll.poll_questions.forEach((rawQuestionData) => {
      let questionData = {
        text: rawQuestionData.question,
        id: +rawQuestionData.id,
        order: +rawQuestionData.order || 1,
        options: []
      };
      rawQuestionData.poll_options.forEach((rawOptionData) => {
        questionData.options.push({
          text: rawOptionData.optionText,
          image: rawOptionData.optionImage || false,
          nextLink: rawOptionData.nextLink || false,
          nextLinkType: rawOptionData.nextLinkType || false,
          id: +rawOptionData.id,
          order: +rawOptionData.order
        });
      });
      params.Item.questions.push(questionData);
    });

    connection.put(params, (err, data) => {
      if (err) {
        return callback(err);
      }
      callback();
    });
  });
};

let removeWebPollFromDDB = (poll, callback) => {
  const params = {
    TableName: "web-poll",
    Key: {
      "pollId": +poll.id
    }
  };

  connection.delete(params, function(err, data) {
    if (err) {
      return callback(err);
    }
    callback(null);
  });
};

let insertPollIdsIntoDDB = ({poll, user}, callback) => {
  let params = {
    Item: {
      pollId: poll.id,
      userId: user.id,
      TW: !!poll.poll_setting.twitterEnabled,
      FB: !!poll.poll_setting.facebookEnabled,
    },
    TableName: 'active-poll-ids'
  };

  connection.put(params, (err, data) => {
    if (err || !data) {
      console.log("error in putting data into active-poll-ids table", err);
      return callback(err || true);
    }
    callback(false);
  });

};

// TODO: Get rid of this hack, and resolve cookie vs token dilemma
let getUserInfo = (id, cb) => {
  User.findOne({
    where: {id: id},
    include: [{
      model: View,
      where: {
        isDeleted: false
      }
    }]
  }).then(user => {
    if (user) {
      cb(null, user);
    } else {
      cb(true);
    }
  }).catch(err => {
    cb(err);
  });
};

let editPollAttributes = (poll, clb) => {
  let params = {
    TableName: "poll",
    Key: {
      pollId: poll.id
    },
    UpdateExpression: "set generalLimit = :generalLimit, generalLimitPeriod = :generalLimitPeriod, textReply = :textReply",
    ExpressionAttributeValues: {
      ":generalLimit": poll.poll_setting.generalLimit,
      ":generalLimitPeriod": poll.poll_setting.generalLimitPeriod,
      ":textReply": poll.poll_setting.textReply || 'Thank you for voting. Powered by swiftpolling.com'
    },
    ReturnValues: "ALL_NEW"
  };
  connection.update(params, function(err, data) {
    clb(err);
  });
};

let editPollCorrectOptionPoints = (poll, clb) => {
  let params = {
    TableName: "option-points",
    Key: {
      optionId: +poll.poll_setting.WEBCorrectOptionId
    },
    UpdateExpression: "set points = :points",
    ExpressionAttributeValues: {
      ":points": +poll.poll_setting.WEBCorrectOptionPoints
    }
  };
  connection.update(params, function(err, data) {
    if (err) {
      clb(err);
    }
    clb(null);
  });
};

let insertPollCorrectOptionPointsIntoDDB = (poll, callback) => {
  let params = {
    Item: {
      "optionId": +poll.poll_setting.WEBCorrectOptionId,
      "points": +poll.poll_setting.WEBCorrectOptionPoints,
    },
    "TableName": 'option-points'
  };

  connection.put(params, (err, data) => {
    if (err) {
      return callback(err);
    }
    callback(null);
  });
};

let putPollDataIntoDDB = ({poll, userData, makePollActive, isNew}, callback) => {
  if (makePollActive) {
    insertPollDataIntoDDB({poll, user: userData}, (err) => {
      if(err) return callback(err);
      insertPollIdsIntoDDB({poll, user: userData}, (err) => {
        if(err) return callback(err);
        if (!!poll.poll_setting.WEBVotingEnabled &&
            poll.poll_setting.WEBCorrectOptionId &&
            poll.poll_setting.WEBCorrectOptionPoints) {
          insertPollCorrectOptionPointsIntoDDB(poll, (err) => {
            if (err) return callback(err);
            callback(null);
          });
        } else {
          callback(null);
        }
      });
    });
  } else {
    editPollAttributes(poll, (err) => {
      if (err) return callback(err);
      if (!!poll.poll_setting.WEBVotingEnabled &&
          poll.poll_setting.WEBCorrectOptionId &&
          poll.poll_setting.WEBCorrectOptionPoints) {
        editPollCorrectOptionPoints(poll, (err) => {
          if (err) return callback(err);
          callback(null);
        });
      } else {
        callback(null);
      }
    });
  }
};

let notifyClients = ({poll, userData, makePollActive, isNew}) => {
  var pollData = poll;
  var accountName = userData.accountName;
  if(makePollActive && (!pollData.isActive || isNew)) {
    pollData.isActive = true;
    clients.broadcast('/poll', accountName, 'newActive', pollData);
  }
  pollData.isActive = makePollActive;
  if(!pollData.poll_setting.WEBShowCorrectOption) {
    pollData.poll_setting.WEBCorrectOptionId = null;
    pollData.poll_setting.WEBCorrectAnswerText = null;
  }
  clients.broadcast('/poll', pollData.id, 'change', {
    delta: false,
    set: pollData
  });
  pollData.isActive = !makePollActive;
};

let insertData = ({poll, userId, makePollActive, isNew}, callback) => {
  let userData = {};

  async.waterfall([
    (cb) => {
      if (!poll.poll_setting.facebookEnabled) {
        return cb(null, null);
      }
      getAccessToken(userId, fbMediumId, (err, fbAccessToken) => {
        if(err) return cb(err);
        cb(null, fbAccessToken);
      });
    },
    (accessToken, cb) => {
      getUserInfo(userId, (err, data) => {
        if(err) return cb(err);
        data.fbAccessToken = accessToken;
        userData = data;
        cb(null);
      });
    },
    (cb) => {
      if(!!poll.poll_setting.WEBVotingEnabled) {
        insertWebPollIntoDDB({poll, userData, makePollActive}, (err) => {
          if(err) {
            console.log('Failed to insert into web-poll', err);
            return cb(err);
          }
          cb(null);
        });
      } else {
        removeWebPollFromDDB(poll, (err) => {
          if(err) {
            console.log('Failed to remove from web-poll', err);
            return cb(err);
          }
          cb(null);
        });
      }
    },
    (cb) => {
      TwitterHashtags.update(poll, makePollActive, cb);
    }
  ], (err, results) => {
    if(err) return callback(err);
    putPollDataIntoDDB({poll, userData, makePollActive, isNew}, (err) => {
      !err && notifyClients({poll, userData, makePollActive, isNew});
      callback(err);
    });
  });
};

export default insertData;


