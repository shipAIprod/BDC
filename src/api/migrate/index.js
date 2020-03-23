import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';
import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';
import removeFakePhoneNumbers from '../../controllers/twilio/removeFakePhoneNumbers';
import addRemovedPollsByHussain from '../../controllers/poll/DDB/addRemovedPollsByHussain';
import addWebPolls from '../../controllers/poll/DDB/addWebPolls';
import analyticsOptionSourceNewStructure from '../../controllers/poll/DDB/analyticsOptionSourceNewStructure';
import updateDDBPhoneNumbers from '../../controllers/user/DDB/updatePhoneNumbers';

import accountService from '../../api/migrate/account';
import pollService from '../../api/migrate/poll';
import create from '../../api/poll/create';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);
router.get('/removeFakePhoneNumbers', removeFakePhoneNumbers);
router.get('/addRemovedPollsByHussain', addRemovedPollsByHussain);
router.get('/addWebPolls', addWebPolls);
router.get('/analyticsOptionSourceNewStructure', analyticsOptionSourceNewStructure);
router.get('/updateDDBPhoneNumbers', updateDDBPhoneNumbers);

router.get('/getUsers/:groupName', accountService.getAll);
router.post('/addAccount', accountService.create);
router.post('/addPoll', pollService.addUserId, create.prepareData, create.createPoll(), pollService.outputSuccess);

module.exports = router;
