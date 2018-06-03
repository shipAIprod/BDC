import { Router } from 'express';
import { authorization, qaConfig, pollConfig, generalConfig, polls } from './controller';

const router = Router();

router.get('/authorization', authorization);
router.get('/qa-config', qaConfig);
router.get('/poll-config', pollConfig);
router.get('/general-config', generalConfig);
router.get('/polls', polls);

module.exports = router;
