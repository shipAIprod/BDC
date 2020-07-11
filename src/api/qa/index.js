import express from 'express';

import * as controller from './controller';
import { getCount } from '../feedback/list';


const router = express.Router();

router.get('/:userId', controller.getAllQAByUserId);
router.get('/all/:accountName', controller.getAllQA);
router.get('/starred/:accountName', controller.getStarredQA);
router.get('/count/:accountName', controller.getUserByAccountName, getCount);

module.exports = router;
