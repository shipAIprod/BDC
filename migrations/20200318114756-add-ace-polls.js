'use strict';
const request = require('request-promise-native');

const config = {
  prod: 'https://poll.excitem.com/s/',
  staging: 'https://pollqa.excitem.com/s/',
  development: 'http://localhost:9000/'
};
let API_ROOT = config.development;

try {
  const { '--env' : env } = process.argv;
  if (env) {
    API_ROOT = config[env];
  }
  if (!API_ROOT) throw 'please provide correct environment';
} catch (error) {
  console.log("Error: ", error);
  return;
}

const defaultData = {
  "scheduled": false,
  "scheduledStart": null,
  "scheduledStop": null,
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
    "showCorrectOption": false,
    "nextLinkButtonTitle": null,
    "nextType": "none",
    "nextPollId": null,
    "correctOptionId": null,
    "correctAnswerText": null,
    "correctOptionPoints": null,
    "resultPageText": "Results",
    "onPollClosing": "tuned",
    "callToActionText": "",
    "callToActionSelectedBackground": "none"
  },
  "sideEffects": [],
  "isActive": false,
  "type": "poll"
};

const polls = [
  {
    "question": "Per person, the U.S. is ranked ___ in the world in its use of resources",
    "options": [{
      "text": "#15"
    }, {
      "text": "#7"
    }, {
      "text": "#3"
    }, {
      "text": "#1"
    }],
  },
  {
    "question": "When were most fossil fuels created?",
    "options": [{
      "text": "65-23 million years ago"
    }, {
      "text": "100-65 million years ago"
    }, {
      "text": "360-140 million years ago"
    }, {
      "text": "900-540 million years ago"
    }],
  },
  {
    "question": "Which of these types of electricity production is most effective at reducing CO2 emissions?",
    "options": [{
      "text": "Solar farms"
    }, {
      "text": "Wave-generated power"
    }, {
      "text": "Nuclear power plants"
    }, {
      "text": "Wind turbines on land"
    }],
  }
];

const createPoll = (body) =>
  request({
    method: 'POST',
    uri: `${API_ROOT}api/v1/migrate/addPoll`,
    body,
    json: true
  });

const getAceUsers = () =>
  request({
    method: 'GET',
    uri: `${API_ROOT}api/v1/migrate/getUsers/Ace`,
    json: true
  });

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const promises = [];
    try {
      const users = await getAceUsers();
      users.map((user) => {
        polls.map((poll) => {
          promises.push(createPoll({ ...poll, ...defaultData, ...{ userId: user.id } }));
        });
      });
      return await Promise.all(promises);
    } catch (error) {
      return await Promise.reject(error);
    }
  },

  down: (queryInterface, Sequelize) => {}
};
