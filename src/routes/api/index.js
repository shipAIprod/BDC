import express from 'express';
const router = express.Router();
import * as webVoting from '../../ballot-api-core/services/webVoting';
import * as mobileCommonsHandler from '../../ballot-api-core/controllers/mobileCommons/handler';
import * as audienceQaHandler from '../../ballot-api-core/controllers/audienceQa/handler';
import * as feedbackHandler from '../../ballot-api-core/controllers/feedback/handler';
import * as passwordForgot from '../../ballot-api-core/controllers/password/forgot';
import * as passwordReset from '../../ballot-api-core/controllers/password/reset';
import * as auth from '../../ballot-api-core/controllers/auth/handler';
import * as userVotes from '../../ballot-api-core/services/userVotes';
import * as videoHandler from '../../ballot-api-core/controllers/video/handler';
import * as chatHandler from '../../ballot-api-core/controllers/chat/handler';
import * as whitelistService from '../../ballot-api-core/services/whitelistService';
import * as notificationsHandler from '../../ballot-api-core/controllers/notifications/handler';
// testDb import removed (F1 security fix: route deleted)
import * as websocket from '../../ballot-api-core/services/websocket';
import * as twilioHandler from '../../ballot-api-core/controllers/twillio/handler';
import * as userHandler from '../../ballot-api-core/controllers/user/handler';
import * as pollHandler from '../../ballot-api-core/controllers/poll/handler';
import * as pollGroupHandler from '../../ballot-api-core/controllers/pollGroup/handler';
import * as domainHandler from '../../ballot-api-core/controllers/domain/handler';
import { validateWebSocketSecret } from '../../middleware/validateWebSocketSecret';

import authorize from '../../ballot-api-core/controllers/auth/handler';
import { authorizeCustomer } from '../../ballot-api-core/controllers/auth/handler';
import {
  requireAccountOwner,
  requireUserTokenOfAccount,
} from '../../ballot-api-core/controllers/auth/accountOwnership';

const {
  voterHandler: authorizeVoter,
  voterHandlerOptional: authorizeVoterOptional,
  appUserHandler: authorizeAppUser,
} = authorize;

// Twilio routes
//TODO: check how these are receiving params
router.post('/receiveSMS', twilioHandler.receiveTwilioSMS);
router.post('/receiveSMSGatedAccess', twilioHandler.receiveTwilioSMSGatedAccess);
router.post('/receiveCallGatedAccess', twilioHandler.receiveTwilioCallGatedAccess);
router.post('/receiveCall', twilioHandler.receiveTwilioCall);
// sendSMS route deleted (F1 security fix: open SMS relay)

// MobileCommons routes
router.post('/mobileCommons/receiveSMS', mobileCommonsHandler.receiveShortCodeSMS);

// WebVoting routes
router.post('/vote-allowed', webVoting.voteAllowed);
router.post('/receiveWebVote', webVoting.receiveWebVote);

// Feedback routes
router.post('/logWebFeedback', feedbackHandler.logWebFeedback);
router.post('/logAudienceQuestion', audienceQaHandler.logAudienceQuestion);
router.post('/feedback/reply', feedbackHandler.replyToQuestion);
router.get('/feedback/:feedbackId/reply', feedbackHandler.getRepliesForFeedback);
router.put('/feedback/vote', feedbackHandler.voteForFeedback);
router.get('/feedbacks/voted/:voterId', feedbackHandler.feedbackListVotedByUser);


// WebSocket API Gateway callback routes (restricted by shared secret)
router.post('/websocket/connect', validateWebSocketSecret, websocket.onConnect);
router.post('/websocket/join', validateWebSocketSecret, websocket.joinGroup);
router.post('/websocket/leave', validateWebSocketSecret, websocket.leaveGroup);
router.post('/websocket/disconnect', validateWebSocketSecret, websocket.onDisconnect);
// These broadcast/messages routes are not API Gateway callbacks; they require auth (removed from allowlist)
router.post('/websocket/broadcast', websocket.broadcast);
router.post('/websocket/messages', websocket.sendMessages);

// QA routes
router.get('/open/qa', authorizeCustomer, audienceQaHandler.getList);
router.get('/public/qa/:accountName', audienceQaHandler.getList);

// Password routes
router.post('/password/forgot', passwordForgot.handler);
router.put('/password/reset', passwordReset.handler);

// Auth routes
router.post('/user/signup', auth.signup);
router.post('/user/signup/token', auth.registerAndGenerateToken);
router.post('/user/signin', auth.signin);
router.post('/user/signin/token', auth.loginByExternalToken);
router.post('/user/:accountName/signin/:group', auth.loginByEncryptedData);
router.get('/user/email/:email/userId', auth.userId);

// Poll routes
router.post('/poll/vote', webVoting.receiveWebVoteCustomerUrl);
router.post('/poll/process-vote', pollHandler.processVote);
router.get('/poll/active/:accountName', pollHandler.getActivePollIdByAccountName);
router.get('/poll/:pollId/results', pollHandler.getPollResultsById);
router.get('/poll/:pollId/settings', pollHandler.getPollSettings);
router.get('/poll/:pollId/features', pollHandler.getPollFeatures);
router.put('/poll/start', authorizeVoter, pollHandler.updateStartTimeStamp);

// Voter routes
router.post('/voter/vote/:voteId', authorizeVoterOptional, userVotes.registerVote);
router.get('/voter', authorizeVoter, userVotes.getVoterData);
router.get('/voter/rank', authorizeVoter, userVotes.getVoterRank);
router.get('/voter/polls', authorizeVoter, userVotes.votedPolls);
router.get('/voter/votes', authorizeVoter, userVotes.getUserVotes);
router.get('/voter/votessummary/:pollGroupId', authorizeVoterOptional, userVotes.getUserVotesSummary);
router.get('/voter/externalToken/:token', userVotes.userInfoByExternalId);

// Poll group routes
router.get(
  '/pollgroup/:pollGroupId/voting-history/me',
  authorizeVoter,
  pollGroupHandler.getUserVotingHistory,
);
router.get('/pollGroup/:pollGroupId/settings', pollGroupHandler.getPollGroupSettings);
router.get('/pollGroup/active/:accountName', pollGroupHandler.getActivePollGroupSettings);
router.get('/user/:accountName/poll/active/settings', pollGroupHandler.getPollSettingsByAccountName);


// Video routes
router.get('/user/:accountName/video/token', videoHandler.getToken);

// Chat routes
router.get('/user/:accountName/chat/channels', chatHandler.listChannels);
router.get('/user/:accountName/chat/guests', chatHandler.getAllUsers);
router.post('/user/:accountName/chat/guest', chatHandler.loginGuest);
router.put('/user/:accountName/chat/guest/:guestId', chatHandler.updateChatUserHandler);
router.post(
  '/user/:accountName/chat/channel/:channelId/message/:messageId/action',
  chatHandler.createChatReactionHandler,
);
router.delete(
  '/user/:accountName/chat/channel/:channelId/message/:messageId/action/:actionId',
  chatHandler.removeChatReactionHandler,
);
router.get('/user/:accountName/chat/settings', chatHandler.getChatSettings);

// Access routes
router.get('/poll/:pollId/whitelist-access', authorizeVoterOptional, whitelistService.handler);

// Notification routes
router.post(
  '/notifications/chats/:chatId/channels/:channelId',
  notificationsHandler.notifyUsersByChatIdWithinChannel,
);

// Domain routes
router.get('/domains/trusted', domainHandler.getTrustedDomains);

// Streaming routes
router.get(
  '/poll/streaming/:accountName/duration/:duration',
  pollHandler.getStreamingPollByAccountName,
);

// User routes
router.get('/user/:accountName/voter/:voterId/qa', userHandler.getVoterQuestionsWithReplies);
router.get('/user/:accountName/poll/:pollId/wordcloud', feedbackHandler.getWordCloudWeightedList);
router.get('/user/:accountName/poll/:pollId/qa', feedbackHandler.getQuestionAnswerList);
router.get('/users/:accountName/qa/count', userHandler.getFeedbackCount);
router.get('/user/:accountName/voter/:voterId/qa/count', userHandler.getVoterQuestionCount);
router.get('/user/:accountName/features', userHandler.getUserFeatures);
// Producer-mode link tokens: only the logged-in owner of :accountName.
router.post(
  '/user/:accountName/token',
  authorizeAppUser,
  requireAccountOwner,
  userHandler.generateUserToken,
);
router.get(
  '/user/:accountName/token',
  authorizeAppUser,
  requireAccountOwner,
  userHandler.getTokenByAccountName,
);
router.delete(
  '/user/:accountName/token/:userTokenId',
  authorizeAppUser,
  requireAccountOwner,
  requireUserTokenOfAccount,
  userHandler.deleteUserToken,
);
router.get('/user/:accountName/game/settings', userHandler.getUserGamingSettings);
router.get('/user/:accountName/leaderboard', userHandler.getLeaderboard);
router.get(
  '/user/:accountName/pollgroup/:pollGroupId/leaderboard',
  userHandler.getLeaderBoardByPollGroup,
);

// Directory routes
router.get('/voters', authorizeAppUser, userHandler.getVoterDirectory);
router.get('/winner', authorizeAppUser, userHandler.getRandomWinner);

// Test routes
// test-db route deleted (F1 security fix: exposed user data)

export default router;
