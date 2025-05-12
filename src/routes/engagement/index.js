import { Router } from 'express';
import * as api from '../../api/engagement';

const router = Router();
router.get('/list', api.getAll);
// router.get('/search', api.findByLabel);
// router.get('/qr-code/', api.qr.getQRCode);
// router.get('/:id', api.getOne);

// router.post('/',
//   ...validationSteps,
//   api.create
// );

// router.put('/:id',
//   ...validationSteps,
//   api.update
// );

// router.delete('/:id', api.remove);

module.exports = router;
