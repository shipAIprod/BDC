import { Router } from 'express';
import { authorization, pollConfig, polls } from './controller';

const router = Router();

router.get('/authorization', authorization);
router.get('/poll-config', pollConfig);
router.get('/polls', polls);

module.exports = router;
