import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';
import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';
import removeFakePhoneNumbers from '../../controllers/twilio/removeFakePhoneNumbers';
import addRemovedPollsByHussain from '../../controllers/poll/DDB/addRemovedPollsByHussain';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);
router.get('/removeFakePhoneNumbers', removeFakePhoneNumbers);
router.get('/addRemovedPollsByHussain', addRemovedPollsByHussain);

module.exports = router;
