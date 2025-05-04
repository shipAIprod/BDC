import Sequelize from 'sequelize';
import database from '../lib/database.js';
import Poll from './poll.js';
import User from './user.js';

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
    correctOptionPoints: Sequelize.BOOLEAN,
    fontId: Sequelize.STRING,
    fontProvider: Sequelize.STRING,
    generalLimit: Sequelize.INTEGER,
    generalLimitPeriod: Sequelize.STRING,
    headerImageURI: Sequelize.STRING,
    isHorizontal: Sequelize.BOOLEAN,
    keywordsEnabled: Sequelize.BOOLEAN,
    lastModifiedDate: Sequelize.DATE,
    multiSelect: Sequelize.BOOLEAN,
    nextLinkButtonTitle: Sequelize.BOOLEAN,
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
    scheduledStart: Sequelize.BOOLEAN,
    scheduledStop: Sequelize.BOOLEAN,
    showCorrectOption: Sequelize.BOOLEAN,
    stayTunedBackground: Sequelize.STRING,
    stayTunedTemplate: Sequelize.STRING,
    storyLinkImage: Sequelize.BOOLEAN,
    storyLinkText: Sequelize.BOOLEAN,
    storyLinkUrl: Sequelize.BOOLEAN,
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
  },
  {
    freezeTableName: true,
  }
);

WebPoll.belongsTo(Poll, { foreignKey: 'pollId' });
WebPoll.belongsTo(User, { foreignKey: 'userId' });

export default WebPoll;
