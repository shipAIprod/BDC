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
  messageQuickReactions: ['👍', '😀', '❤️', '🎉']
};

export const updateSettings = async ({ accountName, settings }) => {
  try {
    console.log(
      Object.keys(DEFAULT_CHAT_SETTINGS).map((setting) => `${setting} = :${setting}`),
      ExpressionAttributeValues
    );
    const ExpressionAttributeValues = {};
    for (const key in settings) {
      ExpressionAttributeValues[`:${key}`] = settings[key];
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
    console.log(e);
    throw new BallotError({
      message: e,
      id: 'UPDATE_CHAT_SETTINGS',
      statusCode: 500
    });
  }
};
