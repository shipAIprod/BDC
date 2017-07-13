import express from 'express';

import * as controller from './presentation.controller';

const router = express.Router();

router.get('/poll/:id', controller.getPresentationPage);

module.exports = router;
