import { Router } from 'express';
import { authorization } from './controller';

const router = Router();

router.get('/authorization', authorization);

module.exports = router;
