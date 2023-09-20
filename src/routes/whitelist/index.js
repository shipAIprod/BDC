import { Router } from 'express';
import * as api from '../../api/whitelist';
const router = Router();

router.get('/:id', api.getAll);
router.get('/byId/:id', api.getById);
router.post('/:id', api.create);
router.put('/:id', api.update);
router.delete('/:id', api.remove);
router.post('/sendEmail', api.sendLink);
module.exports = router;