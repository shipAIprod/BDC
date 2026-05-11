import express from 'express';
import * as brandingTemplateApi from '../../api/brandingTemplate';

const router = express.Router();

router.get('/user', brandingTemplateApi.getByUserId);
router.get('/user/presentation', brandingTemplateApi.getPresentationByUserId);
router.put('/user/presentation', brandingTemplateApi.savePresentationByUserId);
router.post('/', brandingTemplateApi.create);
router.get('/:templateId', brandingTemplateApi.get);
router.put('/:templateId', brandingTemplateApi.edit);
router.delete('/:templateId', brandingTemplateApi.remove);

export default router;
