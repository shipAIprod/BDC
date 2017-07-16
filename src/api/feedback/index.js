import express from 'express';

import { getList, getCount, getLastReceived } from './list';
import { stateChange, remove} from './actions';

const router = express.Router();

router.get('/lastReceived', getLastReceived);
router.get('/count', getCount);
router.get('/unread', getList);
router.get('/starred', getList);
router.get('/archived', getList);
router.put('/', stateChange);
router.delete('/:id', remove);

module.exports = router;
