import Sequelize from 'sequelize';
import database from '../lib/database.js';

const WebPoll = database.define(
  'web_poll',
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    pollId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'poll',
        key: 'id',
      },
    },
    answerBackgroundColor: Sequelize.STRING,
    answerTextColor: Sequelize.STRING,
    backgroundName: Sequelize.STRING,
    callToActionSelectedBackground: Sequelize.STRING,
    callToActionText: Sequelize.STRING,
    canSkip: Sequelize.BOOLEAN,
    cornerStyle: Sequelize.STRING,
    correctAnswerText: Sequelize.STRING,
    correctOptionId: Sequelize.BIGINT,
    correctOptionPoints: Sequelize.INTEGER,
    fontId: Sequelize.STRING,
    fontProvider: Sequelize.STRING,
    generalLimit: Sequelize.INTEGER,
    generalLimitPeriod: Sequelize.STRING,
    headerImageURI: Sequelize.STRING,
    isHorizontal: Sequelize.BOOLEAN,
    keywordsEnabled: Sequelize.BOOLEAN,
    lastModifiedDate: Sequelize.DATE,
    multiSelect: Sequelize.BOOLEAN,
    nextLinkButtonTitle: Sequelize.STRING,
    nextPollId: Sequelize.INTEGER,
    nextType: Sequelize.STRING,
    onPollClosing: Sequelize.STRING,
    playEndpoint: Sequelize.STRING,
    preloaderEnabled: Sequelize.BOOLEAN,
    product: Sequelize.STRING,
    questions: Sequelize.JSON,
    questionTextColor: Sequelize.STRING,
    resultsEnabled: Sequelize.BOOLEAN,
    resultsPageText: Sequelize.STRING,
    scheduled: Sequelize.BOOLEAN,
    scheduledStart: Sequelize.DATE,
    scheduledStop: Sequelize.DATE,
    showCorrectOption: Sequelize.BOOLEAN,
    stayTunedBackground: Sequelize.STRING,
    stayTunedTemplate: Sequelize.STRING,
    stopTimeStamp: Sequelize.BIGINT,
    storyLinkImage: Sequelize.STRING,
    storyLinkText: Sequelize.STRING,
    storyLinkUrl: Sequelize.STRING,
    streamingStart: Sequelize.BIGINT,
    templateName: Sequelize.STRING,
    templateType: Sequelize.STRING,
    timeLimit: Sequelize.INTEGER,
    userId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'auth_user',
        key: 'userId',
      },
    },
    votingEnabled: Sequelize.BOOLEAN,
    isActive: Sequelize.BOOLEAN,
  },
  {
    freezeTableName: true,
  }
);

export default WebPoll;
