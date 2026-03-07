import express from 'express';
import * as brandingTemplateApi from '../../api/brandingTemplate';

const router = express.Router();

router.get('/user', brandingTemplateApi.getByUserId);
router.post('/', brandingTemplateApi.create);
router.get('/:templateId', brandingTemplateApi.get);
router.put('/:templateId', brandingTemplateApi.edit);
router.delete('/:templateId', brandingTemplateApi.remove);

export default router;
