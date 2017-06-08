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

let optionIds;
let builtOptions;

let createPoll = (req, res) => {
  let question, options;
  question = req.body.question;
  options = req.body.options;
  console.log(req.user);

  Poll.build({
    userId: req.user.id,
    isActive: true,
    isDeleted: false,
  }).save().then((data)=> {
    let pollId = data.dataValues.id;
    PollQuestion.build({
      pollId: pollId,
      question: question,
      order: 2,
      isDeleted: false,
    }).save().then(function(data) {
      let questionId = data.dataValues.id;

      let option;
      builtOptions = 0;
      optionIds = [];
      for (let i = 0; i < options.length; i++) {
        option = options[i];
        insertPollOption(req, res, pollId, option, questionId)

      }
    });

    console.log("I can't beleive", data.dataValues.id);
  });


  console.log('creating the best poll ever');
};

let insertPollOption = function(req, res, pollId, option, questionId) {
  let textReply = req.body.textReply;
  let sources = req.body.sources;
  PollOption.build({
    questionId: questionId,
    optionText: option.text,
    userOptionId: 321,
    isDeleted: false,
    order: 2,
  }).save().then(function(data) {
    let optionId = data.dataValues.id;
    option.id = optionId;
    option.questionId = questionId;
    optionIds.push(optionId);
    builtOptions++;
    if (builtOptions === req.body.options.length) {
      PollSetting.build({
        pollId: pollId,
        web_enabled: !!sources.WEB,
        twitter_enabled: !!sources.TW,
        facebook_enabled: !!sources.FB,
        html5_voting_enabled: !!sources.HTML5,
        sms_enabled: !!sources.SMS,
        text_reply: textReply,
      }).save().then(function() {
        insertPollDataIntoDDB(req, pollId, questionId);
        insertAnalyticsDataIntoDDB(req, pollId);
        res.send();
      });
    }
    console.log(optionId);
  });
};

let insertPollDataIntoDDB = (req, pollId, questionId) => {
  let options = req.body.options;
  let params = {
    Item: {
      pollId: pollId,
      userId: req.user.id,
      phoneNumber: 855885143,
      isActive: true,
      isScheduled: false,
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

  docClient.put(params, (err, data) => {
    if (err) {
      console.log("error in putting data into Poll table", err);
    } else if (data) {

    }
  });

};

let insertAnalyticsDataIntoDDB = (req, pollId) => {
  let options = req.body.options;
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
      console.log(data);
      console.log('in the successful callback');
    }
  });

  // docClient.put(paramsArea, (err, data) => {
  //   if (err) {
  //     console.log("error in putting data into Analytics_option_area table", err);
  //   } else if (data) {
  //   }
  // });
};


export default createPoll;
