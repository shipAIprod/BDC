import express from 'express';

import * as controller from './controller';

const router = express.Router();

router.get('/poll/:id', controller.getQAPage);

module.exports = router;
