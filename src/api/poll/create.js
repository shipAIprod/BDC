// const AWS = require('aws-sdk');
// AWS.config.update({
//   accessKeyId: "AKIAJA3A3IV4IFGVOSQA",
//   secretAccessKey: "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",
//   "region": "us-east-1"
// });
// const docClient = new AWS.DynamoDB.DocumentClient({region: 'us-east-1'});
// // const rds = new AWS.RDS();
import Poll from '../../models/poll'
import PollQuestion from '../../models/poll_question'
import PollOption from '../../models/poll_option'
import PollSetting from '../../models/poll_settings'

let createPoll = (req, res) => {
  let question, options, textReply, sources;
  question = req.body.question;
  options = req.body.options;
  textReply = req.body.textReply;
  sources = req.body.sources;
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
      let builtOptions = 0;
      for (let i = 0; i < options.length; i++) {
        option = options[i];

        PollOption.build({
          questionId: questionId,
          optionText: option.text,
          userOptionId: 321,
          isDeleted: false,
          order: 2,
        }).save().then(function(data) {
          let optionId = data.dataValues.id;
          builtOptions++;
          if (builtOptions === options.length) {
            res.send();
          }
          console.log(optionId);
        });
      }
    });

    PollSetting.build({
      pollId: pollId,
      web_enabled: !!sources.WEB,
      twitter_enabled: !!sources.TW,
      facebook_enabled: !!sources.FB,
      html5_voting_enabled: !!sources.HTML5,
      sms_enabled: !!sources.SMS,
      text_reply: textReply,
    }).save();

    console.log("I can't beleive", data.dataValues.id);
  });


  console.log('creating the best poll ever');
};

export default createPoll;
