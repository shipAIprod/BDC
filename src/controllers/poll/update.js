import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollSetting from '../../models/poll_settings';
import PollOption from '../../models/poll_option';
import createPoll from '../../controllers/poll/create';

const updateByKeyValues = (pollId, userId, keys, values, successClb, errorClb) => {
  if (!pollId || !userId || !keys ||
    !keys.length || !values || !values.length ||
    keys.length !== values.length) {
    typeof errorClb === 'function' && errorClb('missing parameter');
    return;
  }
  Poll.findOne({where: {id: pollId, userId}})
    .then((poll) => {
      if (!poll) {
        typeof errorClb === 'function' && errorClb('poll is not found');
      }
      const data = {};
      for (let i = 0; i < keys.length; i++) {
        data[keys[i]] = values[i];
      }

      poll.updateAttributes(data).then(() => {
        typeof successClb === 'function' && successClb();
      }).catch(() => {
        typeof errorClb === 'function' && errorClb('poll is not updated');
      });
    }).catch((err) => {
      typeof errorClb === 'function' && errorClb('poll is not found');
    });
};

const updatePollQuestion = (data, clb) => {
  let questionId = data.questionId;
  let question = data.question;
  PollQuestion.update({ question }, {where: {id: questionId}})
              .then(updatedQuestion => {
                typeof clb === 'function' && clb(null);
              }).catch(err => {
    typeof clb === 'function' && clb(err);
  });
};

const updatePollSettings = (data, clb) => {
  let pollId = data.pollId,
    WEB = data.WEB || {},
    textReply = data.textReply;
  PollSetting.update({
    pollId,
    generalLimit: data.voteLimit,
    textReply,
    WEBTemplateName: WEB.selectedTemplate,
    WEBBackgroundName: WEB.selectedBackground,
    WEBWidgetVoting: WEB.widgetVoting,
    WEBStoryLinkURL: WEB.storyLinkURL,
    WEBStoryLinkText: WEB.storyLinkText,
    WEBStoryLinkImage: WEB.storyLinkImage,
    WEBResultPageText: WEB.resultPageText,
    WEBOnPollClosing: WEB.onPollClosing,
  }, {where: {pollId}}).then(() => {
    typeof clb === 'function' && clb(null);
  }).catch(err => {
    typeof clb === 'function' && clb(err);
  });
};

const removePollOption = (questionId, id, clb) => {
  PollOption.destroy({
    where: {questionId, id}
  }).then(done => {
    typeof clb === 'function' && clb();
  }).catch(err => {
    typeof clb === 'function' && clb(err);
  });
};

const updateOptions = (data, clb) => {

  const replaceOptions = (clb) => {
    let counter = 0;
    let erroredOut = false;
    PollOption.findAll({where: {questionId}}).then(options => {
      options.forEach((optionFromDB, key) => {
        if (erroredOut) return;
        let newOptionText = data.options[key] && data.options[key].text;
        let newOptionImage = data.options[key] && data.options[key].optionImage;
        newOptionText && PollOption.update({optionText: newOptionText, optionImage: newOptionImage}, {where: {id: optionFromDB.id}})
           .then(updatedOption => {
             if (++counter === options.length) {
               typeof clb === 'function' && clb();
             }
           }).catch(err => {
             erroredOut = true;
             typeof clb === 'function' && clb(err);
          });
      });
    });
  };

  const addOptions = (data, options, clb) => {
    let counter = 0;
    for (let i = options.length; i < data.options.length; i++) {
      createPoll.insertPollOption(data, data.options[i], optionId => {
        if (++counter === data.options.length - options.length) {
          replaceOptions(clb);
        }
      });
    }
  };

  const removeOptions = (data, clb) => {
    let erroredOut = false;
    for (let i = 0; i < data.deletedOptions.length; i++) {
      if (erroredOut) return;
      let option = data.deletedOptions[i];
      removePollOption(questionId, option.id, (err) => {
        if (err) {
          erroredOut = true;
          typeof clb === 'function' && clb(err);
        }
        replaceOptions(clb);
      });
    }
  };

  let questionId = data.questionId;
  PollOption.findAll({where: {questionId}}).then(options => {
    if (data.options.length > options.length) {
      addOptions(data, options, clb);
    } else if (data.options.length < options.length) {
      removeOptions(data, clb);
    } else {
      replaceOptions(clb);
    }
  });
};

export default {
  updateByKeyValues,
  updatePollQuestion,
  updatePollSettings,
  updateOptions
};
