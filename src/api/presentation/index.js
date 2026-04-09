import express from 'express';
import expressJwt from 'express-jwt';
import config from '../../config/environment';
import * as controller from './presentation.controller';
import * as feedback from '../feedback/list';
import * as pollApi from '../poll/index';
import {getQRCode} from '../poll/qr-code';

const router = express.Router();

// For custom presentation pages, login
router.get('/login', controller.getPresentationLoginPage);
router.post('/login', controller.presentationLogin, controller.getLatestUserPoll, controller.setGetPresentationLink);

// Presentation Page
router.get('/poll', controller.getPresentationPage);

// Dashboard
router.get('/poll/link', controller.getPresentationPageLink);
router.put('/poll/link', controller.savePresentationPageLink);
router.post('/poll/link', controller.checkAndSetPoll, controller.setGetPresentationLink);

// Presentation Page Data/Controls
router.use(expressJwt({
  secret: config.jwt.secret,
  requestProperty: 'token',
  credentialsRequired: false
}));
router.get('/custom', controller.authenticate, controller.getUserId, controller.getCustomPresentationPage);
router.get('/poll/data', controller.authenticate, controller.getPollData);
router.get('/poll/page/settings', controller.authenticate, controller.getPresentationPageSettings);
router.post('/poll/page/settings', controller.authenticate, controller.updatePresentationPageSettings);
router.get('/user/data', controller.authenticate, controller.getUserData);
router.get('/poll/next', controller.authenticate, controller.getNextPollId);
router.get('/poll/prev', controller.authenticate, controller.getPreviousPollId);
router.get('/poll/group-questions', controller.authenticate, controller.getPollGroupQuestions);
router.get('/poll/feedback', controller.authenticate, feedback.getListByPollId);
router.post('/poll/start', controller.authenticate, controller.getUserId, pollApi.update.start);
router.post('/poll/stop', controller.authenticate, controller.getUserId, pollApi.update.stop);
router.post('/poll/group/toggle', controller.authenticate, controller.getUserId, controller.togglePollGroupAttachment);
router.put('/asset/:assetType', controller.authenticate, controller.getUserId, controller.assignAsset);
router.get('/qr-code/:eventCode', controller.authenticate, getQRCode);

// Backwards compatibility with old presentation page route
router.get('/poll/:id', controller.presentationPageOldRoute);

module.exports = router;
