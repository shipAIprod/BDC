const token = localStorage.getItem('token');

const keywordPrefixes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  'AA', 'AB', 'AC', 'AD', 'AE', 'AF', 'AG', 'AH', 'AI', 'AJ', 'AK', 'AL', 'AM', 'AN', 'AO', 'AP', 'AQ', 'AR', 'AS', 'AT', 'AU', 'AV', 'AW', 'AX'];

const defaultPollData = {
  "scheduled": false,
  "scheduledStart": null,
  "scheduledStop": null,
  "keywordsEnabled": true,
  "textReply": "Thank you for your vote",
  "sources": {
    "WEB": true
  },
  "voteLimit": 1,
  "voteLimitPeriod": "year",
  "WEB": {
    "selectedTemplate": "aceGeneral",
    "selectedBackground": "none",
    "widgetVoting": true,
    "includeStoryLink": false,
    "includeNextPollLink": false,
    "storyLinkURL": null,
    "storyLinkText": null,
    "storyLinkImage": null,
    "resultsEnabled": true,
    "showCorrectOption": true,
    "nextLinkButtonTitle": null,
    "nextType": "none",
    "nextPollId": null,
    "correctOptionId": null,
    "correctAnswerText": null,
    "correctOptionPoints": null,
    "resultPageText": "Results",
    "onPollClosing": "results",
    "callToActionText": "",
    "callToActionSelectedBackground": "none"
  },
  "sideEffects": [],
  "isActive": false,
  "type": "poll"
};

const acePolls = [
  {
    "question": "How worried are you about climate change?",
    "options": [{
      "text": "Very worried"
    }, {
      "text": "Somewhat worried"
    }, {
      "text": "Not very worried"
    }, {
      "text": "Not at all worried"
    }]
  },
  {
    "question": "Per person, the U.S. is ranked ___ in the world in its use of resources:",
    "options": [{
      "text": "#15"
    }, {
      "text": "#7"
    }, {
      "text": "#3"
    }, {
      "text": "#1"
    }],
    "WEB": {
      "storyLinkURL": "https://data.footprintnetwork.org/#/?/",
      "storyLinkText": "Put your hand up and make some noise for your answer. How many of you think it’s A? B? C? D? The answer is B. Per capita, Americans are the 7th most resource-consuming people in the world.",
      "correctOptionId": "#7"
    }
  },
  {
    "question": "Which of the following is a fossil fuel?",
    "options": [{
      "text": "Wood"
    }, {
      "text": "Solar energy"
    }, {
      "text": "Hydrogen"
    }, {
      "text": "Coal"
    }],
    "WEB": {
      "storyLinkText": "Coal is a fossil fuel, as are oil and natural gas",
      "correctOptionId": "Coal"
    }
  },
  {
    "question": "By studying ice cores, scientists have shown that when carbon dioxide levels in the atmosphere are higher…",
    "options": [{
      "text": "Earth\'s average temperature is higher"
    }, {
      "text": "Earth\'s average temperature is lower"
    }, {
      "text": "Average rain and snowfall rates are higher"
    }, {
      "text": "Average rain and snowfall rates are lower"
    }],
    "WEB": {
      "storyLinkText": "In the past, higher CO<sub>2</sub> levels are correlated with higher temperature levels.",
      "correctOptionId": "Earth\'s average temperature is higher"
    }
  },
  {
    "question": "\"It's unfair that those who are the least responsible for CO<sub>2</sub> pollution suffer the most from climate change.\" Do you agree?",
    "options": [{
      "text": "Strongly disagree"
    }, {
      "text": "Somewhat disagree"
    }, {
      "text": "Neither agree nor disagree"
    }, {
      "text": "Somewhat agree"
    }, {
      "text": "Strongly agree"
    }]
  },
  {
    "question": "What percent of climate scientists agree with the statement that humans are responsible for climate change?",
    "options": [{
      "text": "22%"
    }, {
      "text": "54%"
    }, {
      "text": "89%"
    }, {
      "text": "97%"
    }],
    "WEB": {
      "storyLinkURL": "https://bigthink.com/politics-current-affairs/climate-change-poll-americans?rebelltitem=1#rebelltitem1",
      "storyLinkText": "97% of climate scientists agree that humans are responsible for climate change.",
      "correctOptionId": "97%"
    }
  },
  {
    "question": "Which of these types of electricity production is most effective at reducing CO<sub>2</sub> emissions?",
    "options": [{
      "text": "Solar farms"
    }, {
      "text": "Wave-generated power"
    }, {
      "text": "Nuclear power plants"
    }, {
      "text": "Wind turbines on land"
    }],
    "WEB": {
      "storyLinkURL": "https://www.cnn.com/interactive/2019/04/specials/climate-change-solutions-quiz/index.html",
      "storyLinkText": "According to Project Drawdown, a ranking of the top 100 solutions to climate change, building wind turbines on land is one of the best ways to reduce CO<sub>2</sub> emissions. #2 is solar farms, # 3 is nuclear, #4 is wave-generated power.",
      "correctOptionId": "Wind turbines on land"
    }
  },
  {
    "question": "How confident are you that young people have the skills to solve climate change?",
    "options": [{
      "text": "Very confident"
    }, {
      "text": "Somewhat confident"
    }, {
      "text": "Not very confident"
    }, {
      "text": "Not at all confident"
    }]
  },
  {
    "question": "What\'s your DOT?",
    "options": [{
      "text": "#LessMeat"
    }, {
      "text": "#GetSocial"
    }, {
      "text": "#DriveLess"
    }, {
      "text": "#HaveTheTalk"
    }]
  },
  {
    "question": "What percent of teenagers in the U.S. say they are motivated to act on climate?",
    "options": [{
      "text": "23%"
    }, {
      "text": "38%"
    }, {
      "text": "54%"
    }, {
      "text": "68%"
    }],
    "WEB": {
      "storyLinkURL": "https://www.washingtonpost.com/science/most-american-teens-are-frightened-by-climate-change-poll-finds-and-about-1-in-4-are-taking-action/2019/09/15/1936da1c-d639-11e9-9610-fb56c5522e1c_story.html?noredirect=on",
      "storyLinkText": "A majority of American teens say they feel afraid and angry, but also motivated. ",
      "correctOptionId": "54%"
    }
  },
];

const editPolls = [{
  "question": "Per person, the U.S. is ranked ___ in the world in its use of resources:",
  "options": [{
    "text": "#15"
  }, {
    "text": "#7"
  }, {
    "text": "#3"
  }, {
    "text": "#1"
  }],
  "WEB": {
    "storyLinkURL": "https://data.footprintnetwork.org/#/?/",
    "storyLinkText": "Put your hand up and make some noise for your answer. How many of you think it's A? B? C? D? The answer is B. Per capita, Americans are the 7th most resource-consuming people in the world.",
    "correctOptionId": "#7"
  }
}, {
  "question": "\"It's unfair that those who are the least responsible for CO<sub>2</sub> pollution suffer the most from climate change.\" Do you agree?",
  "options": [{
    "text": "Strongly disagree"
  }, {
    "text": "Somewhat disagree"
  }, {
    "text": "Neither agree nor disagree"
  }, {
    "text": "Somewhat agree"
  }, {
    "text": "Strongly agree"
  }]
}, {
  "question": "What percent of teenagers in the U.S. say they are motivated to act on climate?",
  "options": [{
    "text": "23%"
  }, {
    "text": "38%"
  }, {
    "text": "54%"
  }, {
    "text": "68%"
  }],
  "WEB": {
    "storyLinkURL": "https://www.washingtonpost.com/science/most-american-teens-are-frightened-by-climate-change-poll-finds-and-about-1-in-4-are-taking-action/2019/09/15/1936da1c-d639-11e9-9610-fb56c5522e1c_story.html?noredirect=on",
    "storyLinkText": "A majority of American teens say they feel afraid and angry, but also motivated. ",
    "correctOptionId": "54%"
  }
},];

const setPlan = (data) =>
  $.ajax({
    url: `${basePath}admin/controls`,
    type: 'POST',
    data,
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const addAccount = (item, data) =>
  $.ajax({
    url: `${basePath}admin/account`,
    type: 'POST',
    data,
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const addAceAccount = (item) => {
  const password = `Ace${item + 1}@${Math.random().toString(36).slice(2)}`;
  console.log('email=', `ace${item + 1}@excitem.tv`, 'password=', password);
  return addAccount(item, {
    name: `ACE${item + 1}`,
    email: `ace${item + 1}@excitem.tv`,
    password,
    groupName: 'Ace'
  });
};

const createAceAccounts = () =>
  [...Array(50).keys()].reduce((promise, item) => {
    return promise
      .then((result) => addAceAccount(item).then((result) =>
        setPlan({ userId: result.id, newPlan: 12 })
      )).catch(console.error);
  }, Promise.resolve());

const createPoll = (data) =>
  $.ajax({
    url: `${basePath}admin/poll`,
    type: 'POST',
    data: JSON.stringify(data),
    dataType: 'json',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const removePoll = (pollId, userId) =>
  $.ajax({
    url: `${basePath}admin/${userId}/poll?pollId=${pollId}`,
    type: 'DELETE',
    dataType: 'json',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const getUsersByGroup = (groupName) =>
  $.ajax({
    url: `${basePath}admin/users/${groupName}`,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const getUserPolls = (userId) =>
  $.ajax({
    url: `${basePath}admin/poll/list/${userId}?page=1&limit=100`,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const getPollsByQuestion = (question) =>
  $.ajax({
    url: `${basePath}admin/poll?question=${question}`,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const insertKeywordsToDDB = (data) => {
  $.ajax({
    url: `${basePath}admin/keyword`,
    type: 'POST',
    data: JSON.stringify(data),
    dataType: 'json',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });
};

const removeKeyword = (pollId) =>
  $.ajax({
    url: `${basePath}admin/keyword?pollId=${pollId}`,
    type: 'DELETE',
    dataType: 'json',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const getKeywordLetter = (userId) =>
  $.ajax({
    url: `${basePath}admin/keyword/${userId}`,
    type: 'GET',
    dataType: 'json',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

const getAceUsers = () => getUsersByGroup('Ace');

const createAcePoll = async (polls) => {
  const promises = [];
  try {
    const users = await getAceUsers();
    users.forEach((user) => {
      polls.forEach((poll) => {
        promises.push(createPoll({
          ...poll,
          ...defaultPollData,
          WEB: {...defaultPollData.WEB, ...poll.WEB},
          ...{userId: user.id}}
        ));
      });
    });
    await Promise.all(promises);
    UiNotification.new("Successfully created polls for ACE accounts", {
      type: "success",
      timeout: true
    });
  } catch (error) {
    UiNotification.new("Failed to create polls", {
      type: "error",
      timeout: true
    });
  }
};

const getKeywordItem = (pollId, option, index, userId, k) => ({
  pollId,
  optionId: option.id,
  optionText: option.optionText,
  keyword: `${keywordPrefixes[index]}${k + 1}`,
  userId
});

const insertKeywords = async (start, end) => {
  const promises = [];
  let userPolls = [];
  try {
    const users = await getAceUsers();
    users.map(async (user, i) => {
      if (i >= start && i <= end) {
        userPolls = await getUserPolls(user.id);
        userPolls.map(async (poll) => {
          poll.poll_questions[0].poll_options.map(async (option, k) => {
            promises.push(await insertKeywordsToDDB(getKeywordItem(poll.id, option, i, user.id, k)));
          });
        })
      }
    });
    await Promise.all(promises);
    UiNotification.new("Successfully Inserted keywords", {
      type: "success",
      timeout: true
    });
  } catch (error) {
   console.log('error', error);
    UiNotification.new("Failed to inserted keywords", {
      type: "error",
      timeout: true
    });
  }
};

const insertNewKeywords = async (polls) => {
  const userLetters = {};
  const promises = [];

  try {
    polls.map(async (poll) => {
      let letter;
      if (userLetters[poll.userId]) {
        letter = userLetters[poll.userId];
      } else {
        const keywordLetter = await getKeywordLetter(poll.userId);
        letter = keywordLetter.letter;
        userLetters[keywordLetter.userId] = letter;
      }
      poll.poll_questions[0].poll_options.map(async (option, k) => {
        promises.push(await insertKeywordsToDDB({
          pollId: poll.id,
          optionId: option.id,
          optionText: option.optionText,
          keyword: `${letter}${k + 1}`,
          userId: poll.userId
        }));
      });

      await Promise.all(promises);
      UiNotification.new("Successfully Inserted keywords", {
        type: "success",
        timeout: true
      });
    });
  } catch (error) {
    console.log('error', error);
    UiNotification.new("Failed to inserted keywords", {
      type: "error",
      timeout: true
    });
  }
};

const removeAcePoll = async (question) => {
  const promises = [];
  try {
    const polls = await getPollsByQuestion(question);
    polls.forEach((poll) => {
      promises.push(removePoll(poll.id, poll.userId));
      promises.push(removeKeyword(poll.id));
    });

    await Promise.all(promises);
    UiNotification.new("Successfully created polls for ACE accounts", {
      type: "success",
      timeout: true
    });
  } catch (error) {
    UiNotification.new("Failed to delete poll", {
      type: "error",
      timeout: true
    });
  }
};

$('#add-ace-accounts').on('click', (e) => createAceAccounts());

$('#add-ace-polls').on('click', async (e) => {
  await createAcePoll(acePolls);
  await insertKeywords(0, 15);
  await insertKeywords(16, 34);
  await insertKeywords(35, 50);
});


$('#remove-poll').on('click', async (e) => {
  const question = 'Are you ready to step up and take action to solve climate change?';
  await removeAcePoll(question);
});

$('#add-new-polls').on('click', async (e) => {
  await createAcePoll(editPolls);
  const userPolls = [];

  for await (let poll of editPolls) {
    userPolls.push(...(await getPollsByQuestion(poll.question)));
  }
  await insertNewKeywords(userPolls);
});

