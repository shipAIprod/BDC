import { Router } from 'express';
import * as api from '../../api/engagement';
import * as folderApi from '../../api/engagementFolder';

const router = Router();
router.get('/list', api.getAll);
router.get('/folders', folderApi.getAll);
router.post('/folder', folderApi.create);
router.put('/move', folderApi.moveEngagement);
router.param('id', folderApi.attachToRequest);
router.get('/folder/:id', folderApi.getOne);
router.put('/folder/:id', folderApi.update);
router.post('/folder/:id/duplicate', folderApi.duplicate);
router.delete('/folder/:id', folderApi.remove);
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

export default router;
