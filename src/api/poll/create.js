const AWS = require('aws-sdk');
AWS.config.update({
  accessKeyId: "AKIAJA3A3IV4IFGVOSQA",
  secretAccessKey: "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",
  "region": "us-east-1"
});
const docClient = new AWS.DynamoDB.DocumentClient({region: 'us-east-1'});
// const rds = new AWS.RDS();

import Poll from '../../models/poll'
import PollQuestion from '../../models/poll_question'
import PollOption from '../../models/poll_option'
import PollSetting from '../../models/poll_settings'
let request = require('request');

let createPollInMedias = (req, res, next) => {
  if(!req.body.sources) {
    return res.status(400).json({ error: 'missing parameter'});
  }
  if(req.body.sources.FB) {
    createFBPoll(req, res, next);
  }
  if (req.body.sources.TW) {
    // create twitter post here
  }
};

let createFBPoll = function(req, res, next) {
  let fbPageId = req.body.fb.page.id;
  let fbPageAccessToken = req.body.fb.page.access_token;
  let message = req.body.question + '? To vote, leave a comment here with a hashtag: ';
  message = encodeURI(message);

  if (req.body.options && req.body.options.length) {
    let option;
    for (let i in req.body.options) {
      option = req.body.options[i];
      message += '%23' + encodeURI(option.hashtag + ' for ' + option.text + ', ');
    }
  }

  let $url = "https://graph.facebook.com/v2.5/" + fbPageId + "/feed";

  let $post_question_url = $url + "?message=" + message +
  "&method=post&access_token=" + fbPageAccessToken;
  console.log("$post_question_url", $post_question_url);
  request($post_question_url, function(error, response, body) {
    let respBody = response && response.body && JSON.parse(response.body);
    if (respBody && respBody.error) {
      console.log("respBody.error.message", respBody.error.message);
    } else {
      next()
    }

  })
};

let insertIntoRDS = (req, res, next) => {
  insertPollIntoRDS(req, () => {
    insertPollSettingsIntoRDS(req, () => {
      insertPollQuestionIntoRDS(req, () => {
        let option;
        let counter = req.body.options.length;
        for (let i = 0; i < req.body.options.length; i++) {
          option = req.body.options[i];
          insertPollOptionIntoRDS(req, option, () => {
            counter--;
            if (counter === 0) {
              next();
            }
          });
        }
      });
    });
  });
};

let insertPollIntoRDS = (req, callback) => {
  Poll.build({
    userId: req.user.id,
    isActive: true,
    isDeleted: false,
  }).save().then((data)=> {
    req.body.pollId = data.dataValues.id;
    console.log('inserted poll id is ', data.dataValues.id);
    callback();
  });
};

let insertPollQuestionIntoRDS = (req, callback) => {
  let pollId = req.body.pollId;
  let question = req.body.question;
  PollQuestion.build({
    pollId: pollId,
    question: question,
    order: 2,
    isDeleted: false,
  }).save().then((data) => {
    req.body.questionId = data.dataValues.id;
    callback();
  });
};

let insertPollSettingsIntoRDS = (req, callback) => {
  let pollId = req.body.pollId,
    sources = req.body.sources,
    textReply = req.body.textReply;
  PollSetting.build({
    pollId: pollId,
    web_enabled: !!sources.WEB,
    twitter_enabled: !!sources.TW,
    facebook_enabled: !!sources.FB,
    html5_voting_enabled: !!sources.HTML5,
    sms_enabled: !!sources.SMS,
    text_reply: textReply,
  }).save().then(() => {
    callback();
  });
};

let insertPollOptionIntoRDS = (req, option, callback) => {
  let questionId = req.body.questionId;
  PollOption.build({
    questionId: questionId,
    optionText: option.text,
    userOptionId: 321,
    isDeleted: false,
    order: 2,
  }).save().then((data) => {
    option.id = data.dataValues.id;
    option.questionId = questionId;
    callback();
  });
};

let insertPollDataIntoDDB = (req, res, next) => {
  let options = req.body.options;
  let pollId = req.body.pollId;
  let params = {
    Item: {
      pollId: pollId,
      userId: req.user.id,
      phoneNumber: 855885143,
      isActive: true,
      isScheduled: false,
      text_reply: req.body.textReply,
      // fb_token: item.fb_token,
      // tw_token: item.tw_token,
      options: req.body.options,
      schedule: {

      }
    },
    TableName: 'poll'
  };

  // for(let i in options) {
  //   params.Item.options.push({
  //     fb_hashtag: item.poll_option[i].fb_hashtag
  //   });
  // }
console.log(params);
  docClient.put(params, (err, data) => {
    if (err) {
      console.log("error in putting data into Poll table", err);
    } else if (data) {
      next();
    }
  });

};

let insertAnalyticsDataIntoDDB = (req, res) => {
  let options = req.body.options;
  let pollId = req.body.pollId;
  let paramsSources = {
      Item: {
        pollId: pollId,
      },
      TableName: 'analytics-option-source'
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
      overall: 0,
      FB: 0,
      Twitter: 0,
      Twilio: 0,
      Web: 0,
      HTML5: 0
    };
    // paramsArea.Item[item.poll_option[i]] = {
    //   overall: 0
    // }
  }
  console.log(paramsSources);

  docClient.put(paramsSources, (err, data) => {
    if (err) {
      console.log("error in putting data into Analytics_option_source table", err);
    } else if (data) {
      // console.log(data);
      console.log('in the successful callback');
      res.send();
    }
  });

  // docClient.put(paramsArea, (err, data) => {
  //   if (err) {
  //     console.log("error in putting data into Analytics_option_area table", err);
  //   } else if (data) {
  //   }
  // });
};


export default function() {
  return [createPollInMedias, insertIntoRDS, insertPollDataIntoDDB, insertAnalyticsDataIntoDDB]
};
