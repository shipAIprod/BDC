import { Router } from 'express';
import { authorization, configOpenended, polls } from './controller';

const router = Router();

router.get('/authorization', authorization);
router.get('/config-openended', configOpenended);
router.get('/polls', polls);

module.exports = router;
