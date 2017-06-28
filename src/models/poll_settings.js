import Sequelize from 'sequelize';
import Poll from './poll';
import database from '../lib/database.js'

let PollSetting = database.define('poll_setting', {
  pollId: Sequelize.INTEGER,
  webEnabled: Sequelize.BOOLEAN,
  scheduled: Sequelize.BOOLEAN,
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
  html5TemplateName: Sequelize.STRING,
  html5BackgroundName: Sequelize.STRING,
  html5OnPollClosing: Sequelize.STRING,
  html5WidgetVoting: Sequelize.BOOLEAN,
  html5StoryLinkURL: Sequelize.STRING,
  html5StoryLinkText: Sequelize.STRING,
  html5StoryLinkImage: Sequelize.STRING,
  twitterRepost: Sequelize.BOOLEAN,
  textReply: Sequelize.STRING,
}, {
  timestamps: false
});

Poll.hasOne(PollSetting);

export default PollSetting;
