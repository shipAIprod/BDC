import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';
import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);

module.exports = router;
