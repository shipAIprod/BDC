import express from 'express';
const router = express.Router();
import * as handler from '../../ballot-api-core/handler';
import * as webVoting from '../../ballot-api-core/webVoting';
import * as mobileCommonsHandler from '../../ballot-api-core/mobileCommons/handler';
import * as audienceQaHandler from '../../ballot-api-core/audienceQa/handler';
import * as feedbackHandler from '../../ballot-api-core/feedback/handler';
import * as passwordForgot from '../../ballot-api-core/password/forgot';
import * as passwordReset from '../../ballot-api-core/password/reset';
import * as authSignup from '../../ballot-api-core/auth/signup';
import * as authSignin from '../../ballot-api-core/auth/signin';
import * as authVeevSignin from '../../ballot-api-core/auth/veevSignin';
import * as userVotes from '../../ballot-api-core/userVotes';
import * as authGet from '../../ballot-api-core/auth/get';
import * as videoHandler from '../../ballot-api-core/video/handler';
import * as chatHandler from '../../ballot-api-core/chat/handler';
import * as checkPollAccess from '../../ballot-api-core/functions/check-poll-access-by-whitelist';
import * as notificationsHandler from '../../ballot-api-core/notifications/handler';
import * as testDb from '../../ballot-api-core/functions/test-db';
import * as websocket from '../../ballot-api-core/websocket';

import authorize from '../../ballot-api-core/auth/authorize';
import { handler as authorizeCustomer } from '../../ballot-api-core/auth/authorizeCustomer';

const {
  voterHandler: authorizeVoter,
  voterHandlerOptional: authorizeVoterOptional,
  appUserHandler: authorizeAppUser,
} = authorize;

// Twilio routes
//TODO: check how these are receiving params
router.post('/receiveSMS', handler.receiveTwilioSMS);
router.post('/receiveSMSGatedAccess', handler.receiveTwilioSMSGatedAccess);
router.post('/receiveCallGatedAccess', handler.receiveTwilioCallGatedAccess);
router.post('/receiveCall', handler.receiveTwilioCall);

// MobileCommons routes
router.post('/mobileCommons/receiveSMS', mobileCommonsHandler.receiveShortCodeSMS);

// WebVoting routes
router.post('/vote-allowed', webVoting.voteAllowed);
router.post('/receiveWebVote', webVoting.receiveWebVote);

// Feedback routes
router.post('/logWebFeedback', handler.logWebFeedback);
router.post('/logAudienceQuestion', handler.logAudienceQuestion);
router.post('/feedback/reply', audienceQaHandler.replyToQuestion);
router.get('/feedback/:feedbackId/reply', audienceQaHandler.getRepliesForFeedback);
router.put('/feedback/vote', audienceQaHandler.voteForFeedback);
router.get('/feedbacks/voted/:voterId', audienceQaHandler.feedbackListVotedByUser);

// User routes
router.get('/user/:accountName/voter/:voterId/qa', audienceQaHandler.getVoterQuestionsWithReplies);
router.get('/user/:accountName/poll/:pollId/wordcloud', feedbackHandler.getWordCloudList);
router.get('/user/:accountName/poll/:pollId/qa', feedbackHandler.getQaList);

// WebSocket routes
// router.get('/websocket/connect', websocket.onHandShake);
router.post('/websocket/connect', websocket.onConnect);
router.post('/websocket/join', websocket.joinGroup);
router.post('/websocket/leave', websocket.leaveGroup);
router.post('/websocket/disconnect', websocket.onDisconnect);
router.post('/websocket/broadcast', websocket.broadcast);
router.post('/websocket/messages', websocket.sendMessages);

router.get('/users/:accountName/qa/count', audienceQaHandler.getFeedbackCount);
router.get('/user/:accountName/voter/:voterId/qa/count', audienceQaHandler.getVoterQuestionCount);
router.get('/user/:accountName/features', handler.getUserFeatures);
router.post('/user/:accountName/token', handler.generateUserToken);
router.get('/user/:accountName/token', handler.getTokenByAccountName);
router.delete('/user/:accountName/token/:userTokenId', handler.deleteUserToken);
router.get('/user/:accountName/game/settings', handler.getUserGamingSettings);
router.get('/user/email/:email/userId', authGet.userId);

// QA routes
router.get('/open/qa', authorizeCustomer, audienceQaHandler.getList);
// TODO: this might lead to an error because of missing the user.id from authorizeCustomer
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
router.post('/user/signin/token', authSignin.loginByExternalToken);
router.post('/user/:accountName/signin/:group', authVeevSignin.loginByEncryptedData);

// Poll routes
router.post('/poll/vote', webVoting.receiveWebVoteCustomerUrl);
router.get('/poll/active/:accountName', handler.getActivePollIdByAccountName);
router.get('/poll/:pollId/results', handler.getPollResultsById);
router.get('/poll/:pollId/settings', handler.getPollSettings);
router.get('/poll/:pollId/features', handler.getPollFeatures);
router.put('/poll/start', authorizeVoter, handler.updateStartTimeStamp);

// Voter routes
router.post('/voter/vote/:voteId', authorizeVoterOptional, userVotes.registerVote);
router.get('/voter', authorizeVoter, handler.getVoterData);
router.get('/voter/rank', authorizeVoter, handler.getVoterRank);
router.get('/voter/polls', authorizeVoter, userVotes.votedPolls);
router.get('/voter/votes', authorizeVoter, handler.getUserVotes);
router.get('/voter/votessummary/:pollGroupId', authorizeVoterOptional, handler.getUserVotesSummary);
router.get('/voter/externalToken/:token', authGet.userInfoByExternalId);

// Leaderboard routes
router.get('/user/:accountName/leaderboard', handler.getLeaderboard);
router.get(
  '/user/:accountName/pollgroup/:pollGroupId/leaderboard',
  handler.getLeaderBoardByPollGroup,
);

// Poll group routes
router.get(
  '/pollgroup/:pollGroupId/voting-history/me',
  authorizeVoter,
  handler.getUserVotingHistory,
);
router.get('/pollGroup/:pollGroupId/settings', handler.getPollGroupSettings);
router.get('/pollGroup/active/:accountName', handler.getActivePollGroupSettings);
router.get('/user/:accountName/poll/active/settings', handler.getPollSettingsByAccountName);

// Directory routes
router.get('/voters', authorizeAppUser, handler.getVoterDirectory);
router.get('/winner', authorizeAppUser, handler.getRandomWinner);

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

// Domain routes
router.get('/domains/trusted', handler.getTrustedDomains);

// Streaming routes
router.get(
  '/poll/streaming/:accountName/duration/:duration',
  handler.getStreamingPollByAccountName,
);

// Access routes
router.get('/poll/:pollId/whitelist-access', authorizeVoterOptional, checkPollAccess.handler);

// Notification routes
router.post(
  '/notifications/chats/:chatId/channels/:channelId',
  notificationsHandler.notifyUsersByChatIdWithinChannel,
);

// Test routes
router.get('/test-db', testDb.handler);

export default router;
