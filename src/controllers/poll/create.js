import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';

// TODO: Enforce strict tests for everything that is being sent to the backend

const insertPoll = (userId, data, callback) => {
  Poll.build({
    userId,
    isActive: data.isActive,
    isDeleted: false,
  })
  .save()
  .then((data) => {
    console.log('inserted poll id is ', data.dataValues.id);
    callback(null, data.dataValues.id);
  })
  .catch((err) => {
    callback(err);
  });
};

const insertPollQuestion = (data, callback) => {
  const pollId = data.pollId;
  const question = data.question;
  PollQuestion.build({
    pollId,
    question,
    order: 2,
    isDeleted: false,
  })
  .save()
  .then((data) => {
    callback(null, data.dataValues.id);
  })
  .catch((err) => {
    callback(err);
  });
};

const insertPollSettings = (data, callback) => {
  let pollId = data.pollId,
    sources = data.sources,
    WEB = data.WEB || {},
    textReply = data.textReply;

  PollSetting.build({
    pollId,
    cmsEnabled: !!sources.CMS,
    scheduled: data.scheduled,
    scheduledStart: data.scheduledStart,
    scheduledStop: data.scheduledStop,
    fbPollingType: data.FB && data.FB.type,
    fbPage: data.FB && data.FB.page && data.FB.page,
    fbPostId: data.FB && data.FB.postId,
    twitterEnabled: !!sources.TW,
    facebookEnabled: !!sources.FB,
    WEBVotingEnabled: !!sources.WEB,
    generalLimit: data.voteLimit,
    smsEnabled: !!sources.SMS,
    textReply,
    WEBTemplateName: WEB.selectedTemplate,
    WEBBackgroundURI: WEB.selectedBackground,
    WEBWidgetVoting: WEB.widgetVoting,
    WEBStoryLinkURL: WEB.storyLinkURL,
    WEBStoryLinkText: WEB.storyLinkText,
    WEBStoryLinkImage: WEB.storyLinkImage,
    WEBNextLinkButtonTitle: WEB.nextLinkButtonTitle,
    WEBNextPollId: WEB.nextPollId,
    WEBNextType: WEB.nextType,
    WEBResultsEnabled: WEB.resultsEnabled,
    WEBShowCorrectOption: WEB.showCorrectOption,
    WEBCorrectOptionId: WEB.correctOptionId,
    WEBCorrectOptionPoints: WEB.correctOptionPoints,
    WEBResultPageText: WEB.resultPageText,
    WEBOnPollClosing: WEB.onPollClosing,
  })
  .save()
  .then(() => {
    callback(null);
  })
  .catch((err) => {
    callback(err);
  });
};

const insertPollOption = (data, option, callback) => {
  const questionId = data.questionId;
  PollOption.build({
    questionId,
    optionText: option.text,
    optionImage: option.optionImage,
    userOptionId: 321, // TODO: Generalize
    isDeleted: false,
    order: 2,
  }).save().then((data) => {
    callback(null, data.dataValues.id);
  }).catch((err) => {
    callback(err);
  });
};


const collectOptionsDataToInsert = (data) => {
  const options = [];
  let option;
  const questionId = data.questionId;
  for (let i = 0; i < data.options.length; i++) {
    option = data.options[i];
    options.push({
      questionId,
      optionText: option.text,
      optionImage: option.optionImage,
      userOptionId: 321, // TODO: Generalize
      isDeleted: false,
      order: 2,
    });
  }
  return options;
};

const bulkInsertOptions = (data, clb) => {
  const options = collectOptionsDataToInsert(data);
  PollOption.bulkCreate(options)
  .then((data) => {
    typeof clb === 'function' && clb(null);
  }).catch((err) => {
    typeof clb === 'function' && clb(err);
  });
};

export default {
  insertPoll,
  insertPollQuestion,
  insertPollSettings,
  bulkInsertOptions,
};
