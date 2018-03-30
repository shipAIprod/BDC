import express from 'express';
import expressJwt from 'express-jwt';
import config from '../../config/environment';
import * as controller from './presentation.controller';

const router = express.Router();

// Presentation Page
router.get('/poll/:id', controller.getPresentationPage);

// Dashboard
router.get('/poll/link/:id', controller.getPresentationPageLink);
router.put('/poll/link', controller.savePresentationPageLink);

// Presentation Page Data
router.use(expressJwt({
  secret: config.jwt.secret,
  requestProperty: 'token',
  credentialsRequired: true
}));
router.get('/poll/data/:id', controller.authenticate, controller.getPollData);
router.get('/user/data', controller.authenticate, controller.getUserData);

module.exports = router;
