import express from 'express';
import expressJwt from 'express-jwt';
import config from '../../config/environment';
import * as controller from './presentation.controller';
import * as feedback from '../feedback/list';
import * as pollApi from '../poll/index';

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
router.get('/poll/feedback', controller.authenticate, feedback.getListByPollId);
router.get('/poll/start', controller.authenticate, controller.getUserId, pollApi.update.start);
router.get('/poll/stop', controller.authenticate, controller.getUserId, pollApi.update.stop);
router.put('/user/logo', controller.authenticate, controller.getUserId, controller.assignUserLogo);

// Backwards compatibility with old presentation page route
router.get('/poll/:id', controller.presentationPageOldRoute);

module.exports = router;
