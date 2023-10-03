import { Router } from 'express';
import * as api from '../../api/whitelist';
const router = Router();

router.get('/:id', api.getAll);
router.get('/byId/:id', api.getById);
router.post('/sendEmail', api.sendLink);
router.post('/:id', api.create);
router.put('/:id', api.update);
router.delete('/:id', api.remove);
module.exports = router;