import { isUndefined } from 'lodash';
import ChatSetting from '../../models/chat_setting';
import BallotError from '../errors/BallotError';

export const DEFAULT_CHAT_SETTINGS = {
  initializingChatLabel: 'Loading Chat...',
  groupChannelLabel: 'Channels',
  directChannelLabel: 'Users',
  sidebarLogo: '',
  sidebarTagline: '',
  sidebarHeadingLabelColor: '#707177',
  sidebarItemLabelColor: '#2F3138',
  sidebarItemActiveBackgroundColor: '#FFFFFF',
  sidebarItemActiveLabelColor: '#2F3138',
  sidebarBackgroundColor: '#EAEBEF',
  bodyBackgroundColor: '#FFFFFF',
  verifiedIconColor: '#4169E1',
  channelHeaderBorderColor: '#EAEBEF',
  channelHeaderBorderWidth: '1px',
  channelHeaderBackgroundColor: '#FFFFFF',
  channelHeaderLabelColor: '#2F3138',
  inputBackgroundColor: '#FFFFFF',
  signUpHeaderLabel: 'Enter Chat',
  userCardMetaEmail: true,
  userDirectMessaging: true,
  messageAttachments: true,
  messageEmojis: true,
  messageQuickReactions: ['👍', '😀', '❤️', '🎉'],
  publicMode: true,
  chatProfanityFilter: true,
  enableProtectedDomains: false,
  protectedDomains: [],
};

export const updateSettings = async ({ accountName, settings }) => {
  try {
    if (settings.protectedDomains) {
      settings.protectedDomains = settings.protectedDomains.map((domain) =>
        domain.trim()
      );
      // remove empty strings and duplicates
      settings.protectedDomains = settings.protectedDomains.filter(
        (domain, index, self) => domain && self.indexOf(domain) === index
      );
    }

    // Prepare update data by merging with defaults
    const updateData = {};
    for (const key in DEFAULT_CHAT_SETTINGS) {
      updateData[key] = isUndefined(settings[key])
        ? DEFAULT_CHAT_SETTINGS[key]
        : settings[key];
    }

    // Use findOrCreate to handle both new and existing records
    const [chatSetting, created] = await ChatSetting.findOrCreate({
      where: { chatId: accountName },
      defaults: updateData,
    });

    if (!created) {
      // Update existing record
      await chatSetting.update(updateData);
    }

    // Get the updated record
    const updatedSetting = await ChatSetting.findByPk(accountName);

    // Convert to plain object and remove chatId to match original return format
    const result = updatedSetting.get({ plain: true });
    delete result.chatId;

    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_CHAT_SETTINGS',
      statusCode: 500,
    });
  }
};
