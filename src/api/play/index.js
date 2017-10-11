import express from 'express';

import * as controller from './play.controller';

const router = express.Router();

router.get('/:firstParam/:secondParam?', controller.checkInputParams, controller.loadPlayView);
// Preview broken by conflict with above route, fix
router.get('/:accountName/preview', controller.getTemplatePreviewView);

module.exports = router;
