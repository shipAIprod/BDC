import express from 'express';

import * as controller from './play.controller';

const router = express.Router();

router.get('/:firstParam', controller.checkInputParams, controller.getPollTemplatePage);
router.get('/:accountName', controller.activePollResultPage);
router.get('/:accountName/preview', controller.getPollInfo, controller.activePollResultPage);

module.exports = router;
