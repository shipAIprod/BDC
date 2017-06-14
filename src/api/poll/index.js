import express from 'express';

import createPoll from './create';
import getSinglePoll from './getSinglePoll';
import analytics from './analytics';

const router = express.Router();

router.post('/', createPoll());

router.get('/:id', getSinglePoll);
router.get('/analytics/:id', analytics);

// router.post('/', controller.create);

module.exports = router;
