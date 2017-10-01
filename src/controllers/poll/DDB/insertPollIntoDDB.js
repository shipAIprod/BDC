import User from '../../../models/user';
import connection from '../../../modules/DDBConnection';
import getAccessToken from '../../user/getAccessToken';
/**
 * Isnert data into DynamoDB
 * @param poll - this should be full Poll object which includes PollSettings object and Question objects' list
 * which in their turn include Option objects' list
 */
const fbMediumId = 1;
let insertPollDataIntoDDB = (poll, user, fbAccessToken, callback) => {
  let params = {
    Item: {
      pollId: poll.id,
      userId: user.id,
      phoneNumber: user.phoneNumber || 0,
      created: Date.now(),
      isActive: true,
      isScheduled: poll.poll_setting.scheduled,
      lastUpdated: Date.now(),
      CMS_ON: !!poll.poll_setting.cmsEnabled,
      TW_ON: !!poll.poll_setting.twitterEnabled,
      FB_ON: !!poll.poll_setting.facebookEnabled,
      generalLimit: poll.poll_setting.generalLimit,
      WEB_ON: !!poll.poll_setting.WEBVotingEnabled,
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

  if(poll.poll_setting.facebookEnabled) {
    params.Item.fbPage = poll.poll_setting.fbPage;
    params.Item.fbPost= poll.poll_setting.fbPostId;
    params.Item.fbToken= fbAccessToken ;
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

// TODO: Get rid of this hack, and resolve cookie vs token dilemma
let getUserInfo = (id, cb) => {
  User.findOne({
    where: {id: id},
  }).then(user => {
    if (user) {
      cb(false, user);
    } else {
      cb(true, null);
    }
  }).catch(err => {
    cb(true, null);
  });
};

let editPollAttributes = (poll, clb) => {
  let params = {
    TableName: "poll",
    Key: {
      pollId: poll.id
    },
    UpdateExpression: "set generalLimit = :generalLimit, textReply = :textReply",
    ExpressionAttributeValues: {
      ":generalLimit": poll.poll_setting.generalLimit,
      ":textReply": poll.poll_setting.textReply || 'Thank you for voting. Powered by swiftpolling.com'
    },
    ReturnValues: "UPDATED_NEW"
  };
  connection.update(params, function(err, data) {
    typeof clb === 'function' && clb(err);
  });
};

let insertData = (poll, user, makePollActive, callback) => {
  if (!!poll.poll_setting.facebookEnabled) {
    getAccessToken(user.id, fbMediumId, (err, fbAccessToken) => {
      if(err) return callback(true);
      getUserInfo(user.id, (err, userData) => {
        if(err) return callback(true);
        if (makePollActive) {
          insertPollDataIntoDDB(poll, userData, fbAccessToken, (err) => {
            if(err) return callback(true);
            insertPollIdsIntoDDB(poll, (err) => {
              if(err) return callback(true);
              callback();
            });
          });
        } else {
          editPollAttributes(poll, (err) => {
            if (err) return callback(true);
            callback();
          });
        }
      });
    });
  } else {
    getUserInfo(user.id, (err, userData) => {
      if(err) return callback(true);
      if (makePollActive) {
        insertPollDataIntoDDB(poll, userData, '', (err) => {
          if(err) return callback(true);
          insertPollIdsIntoDDB(poll, (err) => {
            if(err) return callback(true);
            callback();
          });
        });
      } else {
        editPollAttributes(poll, (err) => {
          if (err) return callback(true);
          callback();
        });
      }
    });
  }
};

export default insertData;


