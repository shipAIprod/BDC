import express from 'express';
import * as template from './template';
import * as active from './activeTemplate';

const router = express.Router();

router.get('/templates', template.getTemplates);
router.get('/template/:id', template.validateStaticOAInputs, template.loadOnAirTemplate);
router.get('/d/:accountName', template.validateDynamicOAInputs, template.loadOnAirTemplate);
router.get('/activeTemplateTitle', template.activeTemplate);
router.post('/schedule', active.setTemplateSchedule);
router.get('/schedule/:id', active.getTemplateSchedule);

module.exports = router;
