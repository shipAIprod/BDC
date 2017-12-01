import express from 'express';
import * as authentication from './authentication';
import controller from './controller';

const router = express.Router();

router.get('/authenticate', authentication.authenticate());
router.get('/confirm', authentication.confirm());
router.put('/reset', authentication.reset);
router.post('/', controller.prepareData, controller.tweet());

module.exports = router;
