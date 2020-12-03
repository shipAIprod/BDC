import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';

export const DEFAULT_CHAT_SETTINGS = {
  initializingChatLabel: 'Loading Chat...',
  groupChannelLabel: 'Channels',
  directChannelLabel: 'Direct Messages',
  sidebarHeadingLabelColor: '#707177',
  sidebarItemLabelColor: '#2F3138',
  sidebarBackgroundColor: '#EAEBEF',
  bodyBackgroundColor: '#FFFFFF',
  verifiedIconColor: '#4169E1',
  channelHeaderBorderColor: '#EAEBEF',
  channelHeaderBorderWidth: '1px',
  signUpHeaderLabel: 'Enter Chat',
  userCardMetaEmail: 'true'
};

const valueMap = {
  'false': false,
  'true': true
};

const formatSettings = (settings) => {
  for (const key in settings) {
    if (key in valueMap) {
      settings[key] = valueMap[key];
    }
  }
  return settings;
};

export const updateSettings = async ({ accountName, settings }) => {
  try {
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
    return formatSettings(newSettings);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_CHAT_SETTINGS',
      statusCode: 500
    });
  }
};
