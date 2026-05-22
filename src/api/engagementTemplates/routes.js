import { Router } from 'express';
import * as api from './index';

const router = Router();

router.get('/meta', api.getMeta);
router.get('/', api.getList);
router.get('/:id', api.getOne);

export default router;

