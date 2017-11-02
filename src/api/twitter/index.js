import express from 'express';
import * as twitter from './authentication';

const router = express.Router();

router.get('/authenticate', twitter.authenticate());
router.get('/confirm', twitter.confirm());

module.exports = router;
