import Sequelize from 'sequelize';
import Poll from './poll';
import database from '../lib/database.js'

let PollSetting = database.define('poll_setting', {
  pollId: Sequelize.INTEGER,
  web_enabled: Sequelize.BOOLEAN,
  twitter_enabled: Sequelize.BOOLEAN,
  facebook_enabled: Sequelize.BOOLEAN,
  html5_voting_enabled: Sequelize.BOOLEAN,
  sms_enabled: Sequelize.BOOLEAN,
  web_voting_limit: Sequelize.INTEGER,
  num_tweet_reposts: Sequelize.INTEGER,
  num_fb_reposts: Sequelize.INTEGER,
  widget_template_id: Sequelize.INTEGER,
  twitter_repost: Sequelize.BOOLEAN,
  text_reply: Sequelize.STRING,
}, {
  timestamps: false
});

Poll.hasOne(PollSetting);

export default PollSetting;
