import express from 'express';

import * as controller from './play.controller';

const router = express.Router();

router.get('/:firstParam/:secondParam?', controller.checkInputParams, controller.loadPlayView);

module.exports = router;
