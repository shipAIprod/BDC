import express from 'express';
import * as template from './template';
import * as active from './activeTemplate';
import landingPage from './landingPage';

const router = express.Router();

router.get('/templates', template.getTemplates);
router.get('/template/:id', template.validateStaticOAInputs, template.loadOnAirTemplate);
router.get('/d/:accountName', template.validateDynamicOAInputs, template.loadOnAirTemplate);
router.get('/activeTemplateTitle', template.activeTemplate);
router.post('/schedule', active.setTemplateSchedule);
router.get('/schedule/:id', active.getTemplateSchedule);
router.get('/dynamic', landingPage.dynamic);
router.get('/static', landingPage.static);

module.exports = router;
