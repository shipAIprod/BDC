import express from 'express';
import * as template from './template';
import * as active from './activeTemplate';

const router = express.Router();

router.get('/', template.validateStaticOAInputs, template.loadOnAirTemplate);
router.get('/d/:accountName', template.validateDynamicOAInputs, template.loadOnAirTemplate);
router.get('/activeTemplateTitle', template.activeTemplate);
router.post('/schedule', active.setTemplateSchedule);
router.get('/schedule', active.getTemplateSchedule);
router.get('/schedule/list', active.getTemplateScheduleList);

module.exports = router;
