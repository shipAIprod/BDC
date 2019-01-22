import express from 'express';
import * as EmailController from './email.controller';

const router = express.Router();

router.post('/forgot-password', EmailController.forgotPassword);
router.post('/list', EmailController.listRequest);

module.exports = router;
