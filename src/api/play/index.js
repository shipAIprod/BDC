import express from 'express';

import * as controller from './play.controller';

const router = express.Router();

router.get('/:accountName', controller.activePollResultPage);

module.exports = router;
