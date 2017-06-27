import Sequelize from 'sequelize';
import Poll from './poll';
import database from '../lib/database.js'

let PollSetting = database.define('poll_setting', {
  pollId: Sequelize.INTEGER,
  webEnabled: Sequelize.BOOLEAN,
  twitterEnabled: Sequelize.BOOLEAN,
  facebookEnabled: Sequelize.BOOLEAN,
  fbPollingType: Sequelize.STRING,
  fbPage: Sequelize.STRING,
  fbPostId: Sequelize.STRING,
  html5VotingEnabled: Sequelize.BOOLEAN,
  smsEnabled: Sequelize.BOOLEAN,
  webVotingLimit: Sequelize.INTEGER,
  numTweetReposts: Sequelize.INTEGER,
  numFBReposts: Sequelize.INTEGER,
  widgetTemplateId: Sequelize.INTEGER,
  twitterRepost: Sequelize.BOOLEAN,
  textReply: Sequelize.STRING,
}, {
  timestamps: false
});

Poll.hasOne(PollSetting);

export default PollSetting;
