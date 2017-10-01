import express from 'express';
import controller from './controller';

const router = express.Router();

router.get('/poll', controller.authoriseWithToken, controller.getPollDetails,
  controller.getPollAnalytics, controller.responseHandler);


module.exports = router;
