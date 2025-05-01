import Sequelize from 'sequelize';
import database from '../lib/database.js';

const ChatSetting = database.define('chat_setting', {
  chatId: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV4,
  },
  bodyBackgroundColor: Sequelize.STRING,
  channelHeaderBackgroundColor: Sequelize.STRING,
  channelHeaderBorderColor: Sequelize.STRING,
  channelHeaderBorderWidth: Sequelize.STRING,
  channelHeaderLabelColor: Sequelize.STRING,
  chatProfanityFilter: Sequelize.BOOLEAN,
  directChannelLabel: Sequelize.STRING,
  enableProtectedDomains: Sequelize.BOOLEAN,
  groupChannelLabel: Sequelize.BOOLEAN,
  initializingChatLabel: Sequelize.STRING,
  inputBackgroundColor: Sequelize.STRING,
  messageAttachments: Sequelize.BOOLEAN,
  messageEmojis: Sequelize.BOOLEAN,
  messageQuickReactions: Sequelize.JSON,
  protectedDomains: Sequelize.JSON,
  publicMode: Sequelize.BOOLEAN,
  sidebarBackgroundColor: Sequelize.STRING,
  sidebarHeadingLabelColor: Sequelize.STRING,
  sidebarItemActiveBackgroundColor: Sequelize.STRING,
  sidebarItemActiveLabelColor: Sequelize.STRING,
  sidebarItemLabelColor: Sequelize.STRING,
  sidebarLogo: Sequelize.STRING,
  sidebarTagline: Sequelize.STRING,
  signUpHeaderLabel: Sequelize.STRING,
  userCardMetaEmail: Sequelize.BOOLEAN,
  userDirectMessaging: Sequelize.BOOLEAN,
  verifiedIconColor: Sequelize.STRING,
});

export default ChatSetting;
