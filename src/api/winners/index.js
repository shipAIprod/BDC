import express from 'express';
import controller from './controller';

const router = express.Router();

console.log('controller', controller);
router.get('/', controller.getWinners);
router.post('/', controller.saveWinner);

module.exports = router;
