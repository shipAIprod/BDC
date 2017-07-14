import User from '../models/user';
import connection from '../modules/DDBConnection';
import getAccessToken from '../controllers/user/getAccessToken'
/**
 * Isnert data into DynamoDB
 * @param poll - this should be full Poll object which includes PollSettings object and Question objects' list
 * which in their turn include Option objects' list
 */
const fbId = 1;
let insertPollDataIntoDDB = (poll, user, fbAccessToken, callback) => {
  let params = {
    Item: {
      pollId: poll.id,
      userId: user.id,
      phoneNumber: user.phoneNumber || 8558851473,
      created: Date.now(),
      isActive: true,
      isScheduled: poll.poll_setting.scheduled,
      lastUpdated: Date.now(),
      WEB_ON: !!poll.poll_setting.webEnabled,
      TW_ON: !!poll.poll_setting.twitterEnabled,
      FB_ON: !!poll.poll_setting.facebookEnabled,
      fbPage: poll.poll_setting.fbPage || '103275099759495',
      fbPost: poll.poll_setting.fbPostId || '1679602335682525',
      fbToken: fbAccessToken || 'ajksdjfs',
      fbType: poll.poll_setting.fbPollingType || 'media',
      HTML5_ON: !!poll.poll_setting.html5VotingEnabled,
      SMS_ON: !!poll.poll_setting.smsEnabled,
      textReply: poll.poll_setting.textReply || 'Thank you for voting. Powered by swiftpolling.com',
      // fb_token: item.fb_token,
      // tw_token: item.tw_token,
      options: [],
      schedule: {

      }
    },
    TableName: 'poll'
  };
  let option;
  for (let index in poll.poll_questions[0].poll_options) {
    option = poll.poll_questions[0].poll_options[index];
    params.Item.options.push({
      id: option.id,
      questionId: option.questionId,
      text: option.optionText,
    });
  }

  console.log(params);
  connection.put(params, (err, data) => {
    if (err || !data) {
      console.log("error in putting data into Poll table", err);
      return callback(true);
    }
    callback(false);
  });

};

let insertPollIdsIntoDDB = (poll, callback) => {
  let params = {
    Item: {
      pollId: poll.id,
      TW: !!poll.poll_setting.twitterEnabled,
      FB: !!poll.poll_setting.facebookEnabled,
    },
    TableName: 'active-poll-ids'
  };

  connection.put(params, (err, data) => {
    if (err || !data) {
      console.log("error in putting data into active-poll-ids table", err);
      return callback(true);
    }
    callback(false);
  });

};

let insertAnalyticsDataIntoDDB = (poll, callback) => {
  let options = poll.poll_questions[0].poll_options;
  let pollId = poll.id;
  let paramsSources = {
    Item: {
      pollId: pollId,
    },
    TableName: 'analytics-option-source',
    // ConditionExpression: "attribute_not_exists(pollId)"
  };
  // paramsArea = {
  //   Item: {
  //     poll_id: pollId,
  //   },
  //   TableName: 'Analytics_option_area'
  // };

  for(let i in options) {
    paramsSources.Item['id' + options[i].id] = {
      // paramsSources.Item[options[i]] = {
      Overall: 0,
      FB: 0,
      TW: 0,
      SMS: 0,
      WEB: 0,
      HTML5: 0
    };
    // paramsArea.Item[item.poll_option[i]] = {
    //   overall: 0
    // }
  }
  console.log(paramsSources);

  connection.put(paramsSources, (err, data) => {
    if (err) {
      console.log("error in putting data into Analytics_option_source table", err);
      callback(true);
    } else if (data) {
      // console.log(data);
      console.log('in the successful callback');
      callback(false);
    }
  });

};

// TODO: Get rid of this hack, and resolve cookie vs token dilemma
let getUserInfo = (id, cb) => {
  User.findOne({
    where: {id: id},
  }).then(user => {
    if (user && user.phoneNumber) {
      cb(false, user);
    } else {
      cb(true, null);
    }
  }).catch(err => {
    cb(true, null);
  });
};

let insertData = (poll, user, callback) => {
  if (!!poll.poll_setting.facebookEnabled) {
    getAccessToken(user.id, fbId, (err, fbAccessToken) => {
      if(err) return callback(true);
      getUserInfo(user.id, (err, userData) => {
        if(err) return callback(true);
        insertPollDataIntoDDB(poll, userData, fbAccessToken, (err) => {
          if(err) return callback(true);
          insertPollIdsIntoDDB(poll, (err) => {
            if(err) return callback(true);
            insertAnalyticsDataIntoDDB(poll, callback);
          });
        });
      });
    });
  } else {
    getUserInfo(user.id, (err, userData) => {
      if(err) return callback(true);
      insertPollDataIntoDDB(poll, userData, '', (err) => {
        if(err) return callback(true);
        insertPollIdsIntoDDB(poll, (err) => {
          if(err) return callback(true);
          insertAnalyticsDataIntoDDB(poll, callback);
        });
      });
    });
  }
};

export default insertData;


