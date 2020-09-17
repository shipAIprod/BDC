import sequelize from 'sequelize';
import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollSetting from '../../models/poll_settings';
import PollOption from '../../models/poll_option';
import createPoll from '../../controllers/poll/create';
import updatePoll from '../../controllers/poll/DDB/updatePoll';
import BallotError from '../../lib/errors/BallotError';
import connection from '../../modules/DDBConnection';
const { Op } = sequelize;

const updateByKeyValues = (pollId, userId, keys, values, successClb, errorClb) => {
  if (!pollId || !userId || !keys ||
    !keys.length || !values || !values.length ||
    keys.length !== values.length) {
    return errorClb('missing parameter');
  }
  Poll.findOne({ where: { id: pollId, userId } })
    .then((poll) => {
      if (!poll) {
        return errorClb('poll is not found');
      }
      const data = {};
      for (let i = 0; i < keys.length; i++) {
        data[keys[i]] = values[i];
      }
      poll.update(data).then(() => {
        successClb();
      }).catch((err) => {
        errorClb(`poll is not updated: ${err}`);
      });
    }).catch((err) => {
      errorClb(`poll is not found: ${err}`);
    });
};

//@todo replace updateByKeyValues with updateByKeyValuesAsync and rename this one
const updateByKeyValuesAsync = async (pollId, userId, keys, values) => {
  try {
    if (!pollId || !userId || !(keys || []).length ||
      !(values || []).length || keys.length !== values.length) {
      throw new BallotError({
        message: 'Missing parameter',
        id: 'UPDATE_BY_KEY_VALUES',
        statusCode: 400
      });
    }
    const poll = await Poll.findOne({ where: { id: pollId, userId } });
    if (!poll) {
      throw new BallotError({
        message: 'Poll is not found',
        id: 'UPDATE_BY_KEY_VALUES',
        statusCode: 400
      });
    }
    const data = {};
    for (let i = 0; i < keys.length; i++) {
      data[keys[i]] = values[i];
    }
    await poll.update(data);
  } catch (e) {
    next(e);
  }
};

const updatePollQuestion = (data, clb) => {
  const questionId = data.questionId;
  const question = data.question;
  PollQuestion.update({ question }, { where: { id: questionId } })
    .then((updatedQuestion) => {
      clb(null);
    }).catch((err) => {
      clb(err);
    });
};

const updatePollSettings = (data, clb) => {
  let pollId = data.pollId,
    WEB = data.WEB || {},
    textReply = data.textReply;
  PollSetting.update({
    pollId,
    anonymousVoting: data.anonymousVoting,
    generalLimit: data.voteLimit,
    generalLimitPeriod: data.voteLimitPeriod,
    textReply,
    WEBVotingEnabled: !!data.WEB,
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
    WEBCorrectAnswerText: WEB.correctAnswerText,
    WEBCorrectOptionPoints: WEB.correctOptionPoints,
    WEBResultPageText: WEB.resultPageText,
    WEBOnPollClosing: WEB.onPollClosing,
    stayTunedTemplate: WEB.stayTunedTemplate,
    stayTunedBackground: WEB.stayTunedBackground,
    WEBCallToActionText: WEB.callToActionText,
    WEBCallToActionSelectedBackground: WEB.callToActionSelectedBackground,
    scheduled: data.scheduled,
    scheduledStart: data.scheduledStart,
    scheduledStop: data.scheduledStop,
    TWText: data.TW && data.TW.TWText,
    TWImage: data.TW && data.TW.TWImage,
    TWPollType: data.TW && data.TW.TWPollType,
    TWPostId: data.TW && data.TW.TWPostId,
    facebookEnabled: !!data.sources.FB,
    fbPollingType: data.FB && data.FB.type,
    fbPage: data.FB && data.FB.page,
    fbPostId: data.FB && data.FB.postId,
    keywordsEnabled: data.keywordsEnabled
  }, { where: { pollId } }).then(() => {
    clb(null);
  }).catch((err) => {
    clb(err);
  });
};

const removePollOptions = (questionId, optionIds, clb) => {
  PollOption.destroy({
    where: { questionId, id: optionIds },
  }).then((done) => {
    clb();
  }).catch((err) => {
    clb(err);
  });
};

const updateOptions = (data, clb) => {
  const replaceOptions = (clb) => {
    let counter = 0;
    let erroredOut = false;
    PollOption.findAll({
      where: {
        questionId
      }
    }).then((options) => {
      options.forEach((optionFromDB, key) => {
        if (erroredOut) return;
        if(!data.options[key]) {
          ++counter;
          return;
        }
        const newOptionText = data.options[key].text;
        const newOptionImage = data.options[key].optionImage || null;
        const hashtag = data.options[key].TWHashtag;
        PollOption.update({
          optionText: newOptionText,
          optionImage: newOptionImage,
          TWHashtag: hashtag,
          nextLink: data.options[key].nextLink,
          nextLinkType: data.options[key].nextLinkType,
        }, {
          where: {
            id: optionFromDB.id
          }
        })
        .then((updatedOption) => {
          if (++counter === options.length) {
            clb();
          }
        }).catch((err) => {
          erroredOut = true;
          clb(err);
        });
      });
    });
  };

  const addOptions = (data, existingOptions, clb) => {
    const optionsToAdd = data.options.slice(existingOptions.length);
    createPoll.bulkInsertOptions({
      options: optionsToAdd,
      questionId: data.questionId,
    }, (err) => {
      if (err) {
        clb(new Error('failed to insert options'));
      } else {
        replaceOptions(clb);
      }
    });
  };

  const removeOptions = (data, clb) => {
    const optionIds = [];
    for (let i = 0; i < data.deletedOptions.length; i++) {
      optionIds.push(data.deletedOptions[i].id);
    }
    removePollOptions(questionId, optionIds, (err) => {
      if (err) {
        clb(err);
      }
      replaceOptions(clb);
    });
  };

  let questionId = data.questionId;
  PollOption.findAll({ where: { questionId } }).then((options) => {
    if (data.options.length > options.length) {
      addOptions(data, options, clb);
    } else if (data.options.length < options.length) {
      removeOptions(data, clb);
    } else {
      replaceOptions(clb);
    }
  });
};

const updatePollType = (userId, data, clb) => {
  const pollId = data.pollId;
  const type = data.type;
  updateByKeyValues(pollId, userId, ['type'], [type],
    () => {
      clb();
    }, (error) => {
      clb(error);
    });
};

const pollPosition = ({ userId, pollId, oldPosition, newPosition }, cb) => {
  if (oldPosition === newPosition) return cb(false);

  const updateSurroundingPolls = (cb) => {
    const positionChange = (oldPosition < newPosition) ? sequelize.literal('position - 1') : sequelize.literal('position + 1');
    let positionQuery = oldPosition < newPosition ? {[Op.gt]: oldPosition, [Op.lte]: newPosition} : {[Op.gte]: newPosition, [Op.lt]: oldPosition};
    Poll.update({
      position: positionChange,
    }, {
      where: {
        userId,
        position: positionQuery,
      },
    })
    .then(() => {
      cb(null);
    })
    .catch((err) => {
      console.log('Failed to re-order polls', err);
      cb(err);
    });
  };

  const updatePollPosition = (cb) => {
    Poll.update({
      position: newPosition,
    }, {
      where: {
        userId,
        id: pollId,
      },
    })
    .then(() => {
      cb(null);
    })
    .catch((err) => {
      console.log('Failed to re-position poll', err);
      cb(err);
    });
  };

  updateSurroundingPolls((err) => {
    if (err) {
      return cb(err);
    }
    updatePollPosition((err) => {
      cb(err || null);
    });
  });
};

const pollPositionsOnPollCreation = (userId, cb) => {
  Poll.update({
    position: sequelize.literal('position + 1'),
  }, {
    where: {
      userId,
      isDeleted: false,
    },
  })
  .then(() => {
    cb(null);
  })
  .catch((err) => {
    console.log('Failed to re-order polls on poll creation', err);
    cb(err);
  });
};

const pollPositionsOnPollDeletion = (pollId, userId, cb) => {
  Poll.findOne({
    where: {
      id: pollId,
    },
  })
  .then((pollData) => {
    if (!pollData || !pollData.position) return cb(true);
    Poll.update({
      position: sequelize.literal('position - 1'),
    }, {
      where: {
        position: {
          [Op.gt]: pollData.position,
        },
        userId,
        isDeleted: false,
      },
    })
      .then(() => {
        cb(null);
      })
      .catch((err) => {
        console.log('pollPositionsOnPollDeletion: Failed to re-order polls on poll deletion', err);
        cb(err);
      });
  })
  .catch((err) => {
    console.log('pollPositionsOnPollDeletion: Failed to get poll info of deleted poll', err);
    cb(err);
  });
};

const updateTextReply = async ({pollId, textReply}) => {
  await updateTextReplyDDB({pollId, textReply});
  await updateTextReplyRDS({pollId, textReply});
};

const updateTextReplyDDB = async ({pollId, textReply}) => {
  return await updatePoll.textReply(pollId, textReply);
};

const updateTextReplyRDS = async ({pollId, textReply}) => {
  return await PollSetting.update({
    textReply,
  }, {
    where: {
      pollId
    }
  });
};

const setPollDDBProperty = async (pollId, property, enabled) => {
  try {
    const propertyName = property === 'anonymousVoting' ? 'anonymityEnabled' : property;
    await connection.update({
      TableName: 'poll',
      Key: {
        pollId: +pollId,
      },
      UpdateExpression: `SET ${propertyName} = :enabled`,
      ExpressionAttributeValues: {
        ':enabled': enabled,
      },
      ReturnValues: 'ALL_NEW',
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'SET_POLL_DDB_PROPERTY', statusCode: 500 });
  }
};

const setProperty = async ({ propertyName, value, pollId }) => {
  try {
    const params = {};
    params[propertyName] = value;
    if (['profanityFilterEnabled', 'anonymousVoting'].indexOf(propertyName) !== -1) {
      await setPollDDBProperty(pollId, propertyName, value);
    }
    await PollSetting.update(params, {
      where: {
        pollId
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'SET_POLL_PROPERTY', statusCode: 500 });
  }
};

export default {
  updateByKeyValues,
  updateByKeyValuesAsync,
  updatePollQuestion,
  updatePollSettings,
  updateOptions,
  updatePollType,
  updateTextReply,
  pollPosition,
  pollPositionsOnPollCreation,
  pollPositionsOnPollDeletion,
  setProperty
};
