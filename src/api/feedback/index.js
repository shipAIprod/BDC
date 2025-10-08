import express from 'express';

import {
  getList,
  getCount,
  getLastReceived,
  insertUserIds,
  getListByPollId,
  getOpenFeedback,
  getCSV,
  getAudienceQACSV,
} from './list';
import {
  stateChange,
  deleteForPoll,
  deleteForUser,
  archiveForUser,
} from './actions';

const router = express.Router();

router.get('/lastReceived', getLastReceived);
router.get('/count', getCount);
router.get('/unread', getList);
router.get('/starred', getList);
router.get('/archived', getList);
router.get('/profane', getList);
router.get('/audience/csv', getAudienceQACSV);
router.get('/csv/:pollId', getCSV);
router.get('/open', getOpenFeedback, getListByPollId); // TODO: is this an appropriate path?
router.put('/', stateChange);
router.delete('/poll/:pollId/:state', deleteForPoll);
router.delete('/user/:state', deleteForUser);
router.post('/all/archive', archiveForUser);

// Migrations
// router.get('/insertUserIds', insertUserIds);

module.exports = router;
