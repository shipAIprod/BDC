import express from 'express';

import * as controller from './presentation.controller';

const router = express.Router();

router.get('/poll/:id', controller.getPresentationPage);
router.get('/poll/link/:id', controller.getPresentationPageLink);
router.put('/poll/link', controller.savePresentationPageLink);

module.exports = router;
