import express from 'express';

import getGTMs from './get';

const router = express.Router();

router.get('/', getGTMs);

module.exports = router;
