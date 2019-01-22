import { Router } from 'express';
import { authorization, main } from './controller';

const router = Router();

router.get('/authorization', authorization);
router.get('/main', main);

module.exports = router;
