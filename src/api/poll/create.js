import connection from '../../modules/DDBConnection';

import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import request from 'request';
import insertDataIntoDDB from '../../modules/insertPolIntoDDB';
import getPollById from '../../modules/getPollById';

let createPollInMedias = (req, res, next) => {
  if(!req.body.sources || !Object.keys(req.body.sources).length) {
    return res.status(400).json({ error: 'Missing parameter: you should choose at least one source'});
  }
  if(req.body.sources.FB && req.body.FB.type === 'hashtag') {
    createFBPoll(req, res, next);
    return;
  }
  if (req.body.sources.TW) {
    return;
    // create twitter post here
  }

  next();
};

let createFBPoll = (req, res, next) => {
  let fbPageId = req.body.FB.page;
  let fbPageAccessToken = req.body.FB.access_token;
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
  request($post_question_url, (error, response, body) => {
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
    webEnabled: !!sources.WEB,
    fbPollingType: req.body.FB && req.body.FB.type,
    fbPage: req.body.FB && req.body.FB.page && req.body.FB.page,
    fbPostId: req.body.FB && req.body.FB.postId,
    twitterEnabled: !!sources.TW,
    facebookEnabled: !!sources.FB,
    html5VotingEnabled: !!sources.HTML5,
    smsEnabled: !!sources.SMS,
    textReply: textReply,
  }).save().then(() => {
    callback();
  });
};

let insertPollOptionIntoRDS = (req, option, callback) => {
  let questionId = req.body.questionId;
  PollOption.build({
    questionId: questionId,
    optionText: option.text,
    userOptionId: 321, // TODO: Generalize
    isDeleted: false,
    order: 2,
  }).save().then((data) => {
    option.id = data.dataValues.id;
    option.questionId = questionId;
    callback();
  });
};

let insertIntoDDB = (req, res) => {
  getPollById(req.body.pollId, req.user.id, poll => {
    insertDataIntoDDB(poll, req.user, () => {
      res.send({pollId: req.body.pollId});
    });
  }, () => {});

};

let insertPollDataIntoDDB = (req, res, next) => {
  let sources = req.body.sources;
  let pollId = req.body.pollId;
  let params = {
    Item: {
      pollId: pollId,
      userId: req.user.id,
      phoneNumber: 855885143, // TODO: Get user's registered phone # from DB
      created: Date.now(),
      isActive: true,
      isScheduled: false,
      WEB_ON: !!sources.WEB,
      TW_ON: !!sources.TW,
      FB_ON: !!sources.FB,
      HTML5_ON: !!sources.HTML5,
      SMS_ON: !!sources.SMS,
      textReply: req.body.textReply || 'thanks for voting',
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
  connection.put(params, (err, data) => {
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
    } else if (data) {
      // console.log(data);
      console.log('in the successful callback');
      res.send({pollId: req.body.pollId});
    }
  });

  // connection.put(paramsArea, (err, data) => {
  //   if (err) {
  //     console.log("error in putting data into Analytics_option_area table", err);
  //   } else if (data) {
  //   }
  // });
};


export default function() {
  return [createPollInMedias, insertIntoRDS, insertIntoDDB]
};
