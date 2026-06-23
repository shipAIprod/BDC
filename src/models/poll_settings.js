import Sequelize from 'sequelize';
import Poll from './poll';
import database from '../lib/database.js';

let PollSetting = database.define('poll_setting', {
  pollId: Sequelize.INTEGER,
  cmsEnabled: Sequelize.BOOLEAN,
  scheduled: Sequelize.BOOLEAN,
  scheduledStart: Sequelize.DATE,
  scheduledStop: Sequelize.DATE,
  twitterEnabled: Sequelize.BOOLEAN,
  facebookEnabled: Sequelize.BOOLEAN,
  anonymousVoting: Sequelize.BOOLEAN,
  generalLimit: Sequelize.INTEGER,
  generalLimitPeriod: Sequelize.STRING,
  fbPollingType: Sequelize.STRING,
  fbPage: Sequelize.STRING,
  fbPostId: Sequelize.STRING,
  WEBVotingEnabled: Sequelize.BOOLEAN,
  smsEnabled: Sequelize.BOOLEAN,
  cmsVotingLimit: Sequelize.INTEGER,
  numTweetReposts: Sequelize.INTEGER,
  numFBReposts: Sequelize.INTEGER,
  WEBTemplateName: Sequelize.STRING,
  WEBBackgroundURI: Sequelize.STRING,
  WEBHeaderImageURI: Sequelize.STRING,
  WEBHeaderVideoURL: Sequelize.STRING,
  WEBHeaderMediaType: {
    type: Sequelize.STRING,
    defaultValue: 'image'
  },
  WEBOnPollClosing: Sequelize.STRING,
  stayTunedTemplate: Sequelize.STRING,
  stayTunedBackground: Sequelize.STRING,
  WEBWidgetVoting: Sequelize.BOOLEAN,
  WEBStoryLinkURL: Sequelize.STRING,
  WEBStoryLinkText: Sequelize.STRING,
  WEBStoryLinkImage: Sequelize.STRING,
  WEBAnswerFeedbackEnabled: Sequelize.BOOLEAN,
  WEBCorrectAnswerFeedback: Sequelize.STRING,
  WEBIncorrectAnswerFeedback: Sequelize.STRING,
  WEBAnswerFeedbackURL: Sequelize.TEXT,
  WEBAnswerFeedbackURLLabel: Sequelize.STRING,
  WEBNextLinkButtonTitle: Sequelize.STRING,
  WEBNextPollId: Sequelize.INTEGER,
  WEBNextType: {
    type: Sequelize.STRING,
    defaultValue: 'none'
  },
  WEBResultsEnabled: Sequelize.BOOLEAN,
  WEBShowCorrectOption: Sequelize.BOOLEAN,
  WEBCanSkip: Sequelize.BOOLEAN,
  WEBTimeLimit: Sequelize.INTEGER,
  WEBCorrectOptionId: Sequelize.INTEGER,
  WEBCorrectAnswerText: Sequelize.STRING,
  WEBCorrectOptionPoints: Sequelize.INTEGER,
  WEBResultPageText: Sequelize.STRING,
  WEBCallToActionText: Sequelize.STRING,
  WEBCallToActionSelectedBackground: Sequelize.STRING,
  twitterRepost: Sequelize.BOOLEAN,
  textReply: Sequelize.STRING,
  TWText: {
    type: Sequelize.STRING(280),
    allowNull: true
  },
  TWLastPostDateTime: Sequelize.DATE,
  TWImage: {
    type: Sequelize.STRING,
    allowNull: true
  },
  TWPollType: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: 'hashTag'
  },
  TWPostId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  keywordsEnabled: Sequelize.BOOLEAN,
  feedbackUpvotingEnabled: {
    type: Sequelize.BOOLEAN,
    defaultValue: true
  },
  feedbackModerationEnabled: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  profanityFilterEnabled: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  fontId: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: 'Open Sans'
  },
  questionTextColor: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: '#FFFFFF'
  },
  answerBackgroundColor: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: '#FFFFFF'
  },
  answerBorderColor: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: '#FFFFFF'
  },
  answerTextColor: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: '#FFFFFF'
  },
  hoverAnswerBackgroundColor: {
    type: Sequelize.STRING,
    allowNull: true
  },
  hoverAnswerTextColor: {
    type: Sequelize.STRING,
    allowNull: true
  },
  cornerStyle: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: 'round'
  },
  WEBIsHorizontal: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  WEBMultiSelect: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  fontProvider: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: 'google'
  },
  presentationBackground: {
    type: Sequelize.STRING,
    allowNull: true
  },
  product: {
    type: Sequelize.ENUM('engage', 'pollGroup'),
    defaultValue: 'engage'
  },
  whitelistId: {
    type: Sequelize.STRING,
    allowNull: true,
  },
  optInText: {
    type: Sequelize.STRING,
    defaultValue: ''
  },
  isOptInEnabled: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  isPrivate: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  randomize: {
    type: Sequelize.BOOLEAN,
    allowNull: true,
    defaultValue: false
  },
  correctOrder: {
    type: Sequelize.BOOLEAN,
    allowNull: true,
    defaultValue: false
  },
  restrictedValidationEnabled: {
    type: Sequelize.BOOLEAN,
    allowNull: true,
    defaultValue: false
  },
  restrictedValidationCount: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: null
  },
  authenticationEmail: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  authenticationPasswordFree: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  authenticationFacebook: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  authenticationGoogle: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  authenticationMicrosoft: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  },
  badgeImage: {
    type: Sequelize.STRING,
    allowNull: true
  },
}, {
  timestamps: false
});

Poll.hasOne(PollSetting);
PollSetting.belongsTo(Poll, {
  foreignKey: 'WEBNextPollId'
});

export default PollSetting;
