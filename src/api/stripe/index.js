import express from 'express';
import event from './event';

const router = express.Router();

router.post('/event/:object', event.injest);

module.exports = router;