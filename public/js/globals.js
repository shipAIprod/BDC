var pollInfo = JSON.parse('[{"id":"10412","question":"test","label":"one","value":"1","image":"",' +
  '"phoneNumber":"4083009151","type":"general","background":null,"widgetCaptcha":"1","localWebVotingLimit":null,' +
  '"globalWebVotingLimit":"2","restrictVotingByIP":"10","WEBVotingEnabled":"1"},{"id":"10412","question":"test",' +
  '"label":"two","value":"2","image":"","phoneNumber":"4083009151","type":"general","background":null,' +
  '"widgetCaptcha":"1","localWebVotingLimit":null,"globalWebVotingLimit":"2","restrictVotingByIP":"10","WEBVotingEnabled":"1"}]');

var requestId = '10418';
var noActivePoll = false;

var activePollLink = [{"id":"10418","question":"test new","label":"one",
  "value":"1","image":"","phoneNumber":"4083009151","type":"general","background":null,
  "widgetCaptcha":"1","localWebVotingLimit":null,"globalWebVotingLimit":"2","restrictVotingByIP":"10","WEBVotingEnabled":"1"},
  {"id":"10418","question":"test new","label":"two","value":"2","image":"","phoneNumber":"4083009151",
    "type":"general","background":null,"widgetCaptcha":"1","localWebVotingLimit":null,"globalWebVotingLimit":"2",
    "restrictVotingByIP":"10","WEBVotingEnabled":"1"}];
var lastActivePollLink = [{"id":"10300","question":"Test question","label":"one","value":"Yes","image":"",
  "phoneNumber":"4083009151","type":"general","background":null,"widgetCaptcha":"1","onPollEnd":"stayTuned",
  "noActivePollMessage":""},{"id":"10300","question":"Test question","label":"two","value":"no","image":"",
  "phoneNumber":"4083009151","type":"general","background":null,"widgetCaptcha":"1","onPollEnd":"stayTuned",
  "noActivePollMessage":""},{"id":"10300","question":"Test question","label":"three","value":"maybe","image":"","phoneNumber":
  "4083009151","type":"general","background":null,"widgetCaptcha":"1","onPollEnd":"stayTuned","noActivePollMessage":""}];
var votePercentagesLink = '[75,25]';
var activePollInitLink = JSON.stringify({"captcha":0});
var logo = "https://excitem.com/theChallenge/img/nbcla.png";
//var activePollLink = "https://d1sfdxdsoielz8.cloudfront.net/nbc/api/active/poll";
//var lastActivePollLink = "https://d1sfdxdsoielz8.cloudfront.net/nbc/api/last/active/poll";
//var votePercentagesLink = "https://d1sfdxdsoielz8.cloudfront.net/nbc/api/votes/percentages";
//var activePollInitLink = "https://excitem.com/nbc/api/active/poll/init";

