import express from 'express';

import createPoll from './create';
import details from './details';
import analytics from './analytics';
// import pollList from './list';

const router = express.Router();

router.post('/', createPoll());

router.get('/details/:id', details);
router.get('/analytics/:id', analytics);
// router.get('/list', pollList);

// router.post('/', controller.create);

module.exports = router;
