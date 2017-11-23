import express from 'express';
import * as authentication from './authentication';
import tweet from './tweet';

const router = express.Router();

router.get('/authenticate', authentication.authenticate());
router.get('/confirm', authentication.confirm());
router.put('/reset', authentication.reset);
router.post('/', tweet());

module.exports = router;
