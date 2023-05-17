import { isUndefined } from 'lodash';
import ddb from '../../modules/DDBConnection';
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
  protectedDomains: []
};

export const updateSettings = async ({ accountName, settings }) => {
  try {
    if (settings.protectedDomains) {
      settings.protectedDomains = settings.protectedDomains.map((domain) => domain.trim());
      // remove empty strings and duplicates
      settings.protectedDomains = settings.protectedDomains.filter((domain, index, self) => domain && self.indexOf(domain) === index);
    }
    const ExpressionAttributeValues = {};
    for (const key in DEFAULT_CHAT_SETTINGS) {
      ExpressionAttributeValues[`:${key}`] = isUndefined(settings[key]) ? DEFAULT_CHAT_SETTINGS[key] : settings[key];
    }
    const { Attributes: newSettings } = await ddb.update({
      TableName: 'chat-settings',
      Key: {
        chatId: accountName
      },
      UpdateExpression: `SET ${Object.keys(DEFAULT_CHAT_SETTINGS).map((setting) => `${setting} = :${setting}`)}`,
      ExpressionAttributeValues,
      ReturnValues: 'ALL_NEW'
    }).promise();
    delete newSettings.chatId;
    return newSettings;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_CHAT_SETTINGS',
      statusCode: 500
    });
  }
};
