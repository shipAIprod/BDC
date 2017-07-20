import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';

let insertPoll = (userId, data, callback) => {

  Poll.build({
    userId: userId,
    isActive: data.isActive,
    isDeleted: false,
  }).save().then((data)=> {
    console.log('inserted poll id is ', data.dataValues.id);
    callback(data.dataValues.id);
  });
};

let insertPollQuestion = (data, callback) => {
  let pollId = data.pollId;
  let question = data.question;
  PollQuestion.build({
    pollId: pollId,
    question: question,
    order: 2,
    isDeleted: false,
  }).save().then((data) => {
    callback(data.dataValues.id);
  });
};
// req.body
let insertPollSettings = (data, callback) => {
  let pollId = data.pollId,
    sources = data.sources,
    html5 = data.HTML5 || {},
    textReply = data.textReply;
  PollSetting.build({
    pollId: pollId,
    cmsEnabled: !!sources.CMS,
    scheduled: false,
    fbPollingType: data.FB && data.FB.type,
    fbPage: data.FB && data.FB.page && data.FB.page,
    fbPostId: data.FB && data.FB.postId,
    twitterEnabled: !!sources.TW,
    facebookEnabled: !!sources.FB,
    html5VotingEnabled: !!sources.HTML5,
    smsEnabled: !!sources.SMS,
    textReply: textReply,
    html5TemplateName: html5.selectedTemplate,
    html5BackgroundName: html5.selectedBackground,
    html5OnPollClosing: 'Please Stay Tuned',
    html5WidgetVoting: html5.widgetVoting,
    html5StoryLinkURL: html5.storyLinkURL,
    html5StoryLinkText: html5.storyLinkText,
    html5StoryLinkImage: html5.storyLinkImage,
  }).save().then(() => {
    callback();
  });
};

let insertPollOption = (data, option, callback) => {
  let questionId = data.questionId;
  PollOption.build({
    questionId: questionId,
    optionText: option.text,
    optionImage: option.image,
    userOptionId: 321, // TODO: Generalize
    isDeleted: false,
    order: 2,
  }).save().then((data) => {
    callback(data.dataValues.id);
  });
};

export default {
  insertPoll,
  insertPollQuestion,
  insertPollSettings,
  insertPollOption
}
