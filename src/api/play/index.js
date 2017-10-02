import express from 'express';

import * as controller from './play.controller';

const router = express.Router();

router.get('/:firstParam', controller.checkInputParams, controller.getPollTemplatePage);

module.exports = router;
