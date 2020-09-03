import express from 'express';
import * as template from './template';
import * as active from './activeTemplate';
import landingPage from './landingPage';
import settings from './settings';
import userToken from '../userToken';
import * as permissionApi from '../permissions';

const router = express.Router();

router.get('/templates', template.getTemplates);
router.get('/template/:id', template.validateStaticOAInputs, template.loadOnAirTemplate);
router.get('/d/:accountName', template.validateDynamicOAInputs, template.loadOnAirTemplate);
router.get('/activeTemplateTitle', template.activeTemplate);
router.post('/schedule', active.setTemplateSchedule);
router.get('/schedule/:id', active.getTemplateSchedule);
router.get('/dynamic', landingPage.dynamic);
router.get('/static', landingPage.static);
router.get('/producer', landingPage.producer);

router.param('userTemplateId', settings.attachToRequestByUserTemplateId);
router.get('/template/:userTemplateId/settings', settings.get);
router.patch('/template/:userTemplateId/setting/:settingKey', settings.update);

router.param('token', userToken.attachToRequest);
router.get('/t/:token/d/:accountName',
  permissionApi.producerModeEnabled,
  template.validateDynamicOAInputs,
  template.loadOnAirTemplate
);
router.get('/t/:token/templates',
  permissionApi.producerModeEnabled,
  template.getTemplates
);
router.get('/t/:token/template/:id',
  permissionApi.producerModeEnabled,
  template.validateStaticOAInputs,
  template.loadOnAirTemplate
);
router.get('/t/:token/d/:accountName',
  permissionApi.producerModeEnabled,
  template.validateDynamicOAInputs,
  template.loadOnAirTemplate
);
router.get('/t/:token/template/:userTemplateId/settings',
  permissionApi.producerModeEnabled,
  settings.get
);
router.patch('/t/:token/template/:userTemplateId/setting/:settingKey',
  permissionApi.producerModeEnabled,
  settings.update
);

module.exports = router;
