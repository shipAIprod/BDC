const ChatSetting = require("../../models/chat_setting");
const BallotError = require("../lib/BallotError");

const DEFAULT_CHAT_SETTINGS = {
  initializingChatLabel: "Loading Chat...",
  groupChannelLabel: "Channels",
  directChannelLabel: "Users",
  sidebarLogo: "",
  sidebarTagline: "",
  sidebarHeadingLabelColor: "#707177",
  sidebarItemLabelColor: "#2F3138",
  sidebarItemActiveBackgroundColor: "#FFFFFF",
  sidebarItemActiveLabelColor: "#2F3138",
  sidebarBackgroundColor: "#EAEBEF",
  bodyBackgroundColor: "#FFFFFF",
  verifiedIconColor: "#4169E1",
  channelHeaderBorderColor: "#EAEBEF",
  channelHeaderBorderWidth: "1px",
  channelHeaderBackgroundColor: "#FFFFFF",
  channelHeaderLabelColor: "#2F3138",
  inputBackgroundColor: "#FFFFFF",
  signUpHeaderLabel: "Enter Chat",
  userCardMetaEmail: true,
  userDirectMessaging: true,
  messageAttachments: true,
  messageEmojis: true,
  messageQuickReactions: ["👍", "😀", "❤️", "🎉"],
  publicMode: true,
  enableProtectedDomains: false,
  protectedDomains: [],
};

exports.getAll = async (chatId) => {
  try {
    const data = await ChatSetting.findByPk(chatId);
    return {
      ...DEFAULT_CHAT_SETTINGS,
      ...(data ? data.get({ plain: true }) : {}),
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: "GET_CHAT_SETTINGS",
      statusCode: 500,
    });
  }
};
