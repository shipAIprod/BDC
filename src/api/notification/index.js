import express from 'express';

import getNotification from './get';
import {markAsRead, markAllRead} from './update';

const router = express.Router();

router.get('/', getNotification);
router.put('/markAsRead', markAsRead);
router.put('/markAllRead', markAllRead);

module.exports = router;
