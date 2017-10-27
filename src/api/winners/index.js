import express from 'express';
import controller from './controller';

const router = express.Router();

router.get('/', controller.getWinners);
router.post('/', controller.saveWinner);

module.exports = router;
