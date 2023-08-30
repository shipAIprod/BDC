import { Router } from 'express';
import * as api from '../../api/whitelist';
const router = Router();

router.get('/:id', api.get);
router.get('/byId/:id', api.getById);
router.post('/:id', api.create);
router.put('/', api.update);
router.delete('/:id', api.remove);
router.post('/:id', api.sendLink);
module.exports = router;