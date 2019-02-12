import express from 'express';

import { getList, getCount, getLastReceived, insertUserIds, getListByPollId, getOpenFeedback, getCSV } from './list';
import { stateChange, remove} from './actions';

const router = express.Router();

router.get('/lastReceived', getLastReceived);
router.get('/count', getCount);
router.get('/unread', getList);
router.get('/starred', getList);
router.get('/archived', getList);
router.get('/csv/:pollId', getCSV);
router.get('/open', getOpenFeedback, getListByPollId); // TODO: is this an appropriate path?
router.put('/', stateChange);

// Migrations
router.get('/insertUserIds', insertUserIds);

module.exports = router;
