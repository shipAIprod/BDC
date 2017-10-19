import express from 'express';

import * as controller from './play.controller';

const router = express.Router();

router.get('/:firstParam/:secondParam?', controller.checkInputParams, controller.loadPlayView);
router.get('/user/vote/link/:authMethod', controller.getUserVoteLink);

module.exports = router;
