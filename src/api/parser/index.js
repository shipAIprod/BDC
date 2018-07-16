import { Router } from 'express';
import { facebookParser } from './controller';

const router = Router();

router.get('/facebook-parser', facebookParser);

module.exports = router;
