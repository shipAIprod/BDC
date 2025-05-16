import express from 'express';
import * as EmailController from './email.controller';

const router = express.Router();

router.post('/forgot-password', EmailController.forgotPassword);
router.post('/list', EmailController.listRequest);
router.post('/send-email-test', EmailController.sendEmailTest);

module.exports = router;
