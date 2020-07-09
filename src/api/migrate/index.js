import express from 'express';

import addGeneralLimits from '../../controllers/poll/DDB/addGeneralLimits';
import setPhoneSIds from '../../controllers/twilio/checkoutPhoneNumbers';
import removeFakePhoneNumbers from '../../controllers/twilio/removeFakePhoneNumbers';
import addRemovedPollsByHussain from '../../controllers/poll/DDB/addRemovedPollsByHussain';
import addWebPolls from '../../controllers/poll/DDB/addWebPolls';
import analyticsOptionSourceNewStructure from '../../controllers/poll/DDB/analyticsOptionSourceNewStructure';
import updateDDBPhoneNumbers from '../../controllers/user/DDB/updatePhoneNumbers';
import fillUserFeature from '../../controllers/migrate/fillUserFeatures';
import fillUserFeatureDDB from '../../controllers/migrate/fillUserFeaturesDDB';
import { getTheFirstAccount, sendReply } from '../../controllers/migrate/recoverBrokenAccounts';
import * as userController from '../users/users.controller';
import controller from '../registration/controller';
import resourceLimitController from '../../controllers/responseLimit';

const router = express.Router();

router.get('/addGeneralLimits', addGeneralLimits);
router.get('/setPhoneSIds', setPhoneSIds);
router.get('/removeFakePhoneNumbers', removeFakePhoneNumbers);
router.get('/addRemovedPollsByHussain', addRemovedPollsByHussain);
router.get('/addWebPolls', addWebPolls);
router.get('/analyticsOptionSourceNewStructure', analyticsOptionSourceNewStructure);
router.get('/updateDDBPhoneNumbers', updateDDBPhoneNumbers);
router.get('/fillUserFeature', fillUserFeature);
router.get('/fillUserFeatureDDB', fillUserFeatureDDB);
router.get('/fillMissingDataForOneAccount',
  getTheFirstAccount,
  userController.setEventCode,
  controller.setDefaultTemplates,
  controller.setInitialTours,
  controller.giveInitialPlan,
  resourceLimitController.insertInitialPlanResponseLimit,
  controller.insertUserSettings,
  controller.insertEndpointSettings,
  controller.addDefaultView,
  sendReply
);

module.exports = router;
