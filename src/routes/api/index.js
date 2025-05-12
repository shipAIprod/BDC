const express = require('express');
const router = express.Router();
const handler = require('../../ballot-api-core/handler');
const webVoting = require('../../ballot-api-core/webVoting');
const mobileCommonsHandler = require('../../ballot-api-core/mobileCommons/handler');
const audienceQaHandler = require('../../ballot-api-core/audienceQa/handler');
const feedbackHandler = require('../../ballot-api-core/feedback/handler');
const passwordForgot = require('../../ballot-api-core/password/forgot');
const passwordReset = require('../../ballot-api-core/password/reset');
const authSignup = require('../../ballot-api-core/auth/signup');
const authSignin = require('../../ballot-api-core/auth/signin');
const authVeevSignin = require('../../ballot-api-core/auth/veevSignin');
const userVotes = require('../../ballot-api-core/userVotes');
const authGet = require('../../ballot-api-core/auth/get');
const videoHandler = require('../../ballot-api-core/video/handler');
const chatHandler = require('../../ballot-api-core/chat/handler');
const checkPollAccess = require('../../ballot-api-core/functions/check-poll-access-by-whitelist');
const notificationsHandler = require('../../ballot-api-core/notifications/handler');
const testDb = require('../../ballot-api-core/functions/test-db');
const { 
  appUserHandler: authorizeAppUser,
  voterHandler: authorizeVoter,
  voterHandlerOptional: authorizeVoterOptional 
} = require('../../ballot-api-core/auth/authorize');
const { handler: authorizeCustomer } = require('../../ballot-api-core/auth/authorizeCustomer');

// Twilio routes
router.post(
  '/receiveSMS',
  handler.receiveTwilioSMS
);
router.post(
  '/receiveSMSGatedAccess',
  handler.receiveTwilioSMSGatedAccess
);
router.post(
  '/receiveCallGatedAccess',
  handler.receiveTwilioCallGatedAccess
);
router.post(
  '/receiveCall',
  handler.receiveTwilioCall
);

// MobileCommons routes
router.post(
  '/mobileCommons/receiveSMS',
  mobileCommonsHandler.receiveShortCodeSMS
);

// WebVoting routes
router.post(
  '/vote-allowed',
  webVoting.voteAllowed
);
router.post(
  '/receiveWebVote',
  webVoting.receiveWebVote
);

// Feedback routes
router.post(
  '/logWebFeedback',
  handler.logWebFeedback
);
router.post('/logAudienceQuestion', handler.logAudienceQuestion);
router.post('/feedback/reply', audienceQaHandler.replyToQuestion);
router.get('/feedback/:feedbackId/reply', audienceQaHandler.getRepliesForFeedback);
router.put('/feedback/vote', audienceQaHandler.voteForFeedback);
router.get('/feedbacks/voted/:voterId', audienceQaHandler.feedbackListVotedByUser);

// User routes
router.get(
  '/user/:accountName/voter/:voterId/qa',
  authorizeVoter,
  audienceQaHandler.getVoterQuestionsWithReplies
);
router.get(
  '/user/:accountName/poll/:pollId/wordcloud',
  authorizeAppUser,
  feedbackHandler.getWordCloudList
);
router.get(
  '/user/:accountName/poll/:pollId/qa',
  authorizeAppUser,
  feedbackHandler.getQaList
);
router.get(
  '/users/:accountName/qa/count',
  authorizeAppUser,
  audienceQaHandler.getFeedbackCount
);
router.get(
  '/user/:accountName/voter/:voterId/qa/count', 
  audienceQaHandler.getVoterQuestionCount
);
router.get(
  '/user/:accountName/features',
  authorizeAppUser,
  handler.getUserFeatures
);
router.post(
  '/user/:accountName/token',
  authorizeAppUser,
  handler.generateUserToken
);
router.get(
  '/user/:accountName/token',
  authorizeAppUser,
  handler.getTokenByAccountName
);
router.delete(
  '/user/:accountName/token/:userTokenId',
  authorizeAppUser,
  handler.deleteUserToken
);
router.get(
  '/user/:accountName/game/settings',
  authorizeAppUser,
  handler.getUserGamingSettings
);
router.get('/user/email/:email/userId', authGet.userId);

// QA routes
router.get(
  '/open/qa',
  authorizeCustomer,
  audienceQaHandler.getList
);
router.get('/public/qa/:accountName', audienceQaHandler.getList);

// SMS routes
router.post('/sendSMS', handler.sendSMS);

// Password routes
router.post('/password/forgot', passwordForgot.handler);
router.put('/password/reset', passwordReset.handler);

// Auth routes
router.post('/user/signup', authSignup.handler);
router.post('/user/signup/token', authSignup.registerAndGenerateToken);
router.post('/user/signin', authSignin.handler);
router.post(
  '/user/signin/token',
  authorizeAppUser,
  authSignin.loginByExternalToken
);
router.post('/user/:accountName/signin/:group', authVeevSignin.loginByEncryptedData);

// Poll routes
router.post('/poll/vote', webVoting.receiveWebVoteCustomerUrl);
router.get('/poll/active/:accountName', handler.getActivePollIdByAccountName);
router.get('/poll/:pollId/results', handler.getPollResultsById);
router.get('/poll/:pollId/settings', handler.getPollSettings);
router.get('/poll/:pollId/features', handler.getPollFeatures);
router.put(
  '/poll/start',
  authorizeVoter,
  handler.updateStartTimeStamp
);

// Voter routes
router.post(
  '/voter/vote/:voteId',
  authorizeVoterOptional,
  userVotes.registerVote
);
router.get(
  '/voter',
  authorizeVoter,
  handler.getVoterData
);
router.get(
  '/voter/rank',
  authorizeVoter,
  handler.getVoterRank
);
router.get(
  '/voter/polls',
  authorizeVoter,
  userVotes.votedPolls
);
router.get(
  '/voter/votes',
  authorizeVoter,
  handler.getUserVotes
);
router.get(
  '/voter/votessummary/:pollGroupId',
  authorizeVoterOptional,
  handler.getUserVotesSummary
);
router.get('/voter/externalToken/:token', handler.getGamificationUserByExternalId);

// Leaderboard routes
router.get('/user/:accountName/leaderboard', authorizeAppUser, handler.getLeaderboard);
router.get(
  '/user/:accountName/pollgroup/:pollGroupId/leaderboard', 
  authorizeAppUser, handler.getLeaderBoardByPollGroup
);

// Poll group routes
router.get('/pollgroup/:pollGroupId/voting-history/me', authorizeVoter, handler.getUserVotingHistory);
router.get(
  '/pollGroup/:pollGroupId/settings',
  authorizeAppUser,
  handler.getPollGroupSettings
);
router.get(
  '/pollGroup/active/:accountName',
  authorizeAppUser,
  handler.getActivePollGroupSettings
);
router.get(
  '/user/:accountName/poll/active/settings',
  authorizeAppUser,
  handler.getPollSettingsByAccountName
);

// Directory routes
router.get(
  '/voters',
  authorizeAppUser,
  handler.getVoterDirectory
);
router.get('/winner', handler.getRandomWinner);

// Video routes
router.get(
  '/user/:accountName/video/token',
  authorizeAppUser,
  videoHandler.getToken
);

// Chat routes
router.get(
  '/user/:accountName/chat/channels',
  authorizeAppUser,
  chatHandler.listChannels
);
router.get(
  '/user/:accountName/chat/guests',
  authorizeAppUser,
  chatHandler.getAllUsers
);
router.post(
  '/user/:accountName/chat/guest',
  authorizeAppUser,
  chatHandler.loginGuest
);
router.put(
  '/user/:accountName/chat/guest/:guestId',
  authorizeAppUser,
  chatHandler.updateChatUser
);
router.post(
  '/user/:accountName/chat/channel/:channelId/message/:messageId/action',
  authorizeAppUser,
  chatHandler.createChatReaction
);
router.delete(
  '/user/:accountName/chat/channel/:channelId/message/:messageId/action/:actionId',
  authorizeAppUser,
  chatHandler.removeChatReaction
);
router.get(
  '/user/:accountName/chat/settings',
  authorizeAppUser,
  chatHandler.getChatSettings
);

// Domain routes
router.get('/domains/trusted', handler.getTrustedDomains);

// Streaming routes
router.get('/poll/streaming/:accountName/duration/:duration', handler.getStreamingPollByAccountName);

// Access routes
router.get(
  '/poll/:pollId/whitelist-access',
  authorizeVoterOptional,
  checkPollAccess.handler
);

// Notification routes
router.post(
  '/notifications/chats/:chatId/channels/:channelId',
  notificationsHandler.notifyUsersByChatIdWithinChannel
);

// Test routes
router.get('/test-db', testDb.handler);

module.exports = router; 