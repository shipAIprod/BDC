import { Router } from 'express';
import * as api from '../../api/whitelist';
const router = Router();

router.get('/:type/:id', api.get);
router.put('/:type/:id', api.save);
router.post('/:type/:id', api.sendLink);
module.exports = router;