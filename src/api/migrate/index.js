import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';
import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';
import removeFakePhoneNumbers from '../../controllers/twilio/removeFakePhoneNumbers';
import addRemovedPollsByHussain from '../../controllers/poll/DDB/addRemovedPollsByHussain';
import addWebPolls from '../../controllers/poll/DDB/addWebPolls';
import analyticsOptionSourceNewStructure from '../../controllers/poll/DDB/analyticsOptionSourceNewStructure';
import updateDDBPhoneNumbers from '../../controllers/user/DDB/updatePhoneNumbers';
import eventCodes from '../../controllers/user/assignEventCodes';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);
router.get('/removeFakePhoneNumbers', removeFakePhoneNumbers);
router.get('/addRemovedPollsByHussain', addRemovedPollsByHussain);
router.get('/addWebPolls', addWebPolls);
router.get('/analyticsOptionSourceNewStructure', analyticsOptionSourceNewStructure);
router.get('/updateDDBPhoneNumbers', updateDDBPhoneNumbers);
router.get('/addEventCodesForActiveUsers', eventCodes.assign);

module.exports = router;
