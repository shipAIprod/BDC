import express from 'express';
import expressJwt from 'express-jwt';
import config from '../../config/environment';
import * as template from './template';
import * as active from './activeTemplate';
import landingPage from './landingPage';
import settings from './settings';
import * as userToken from '../userToken';

const router = express.Router();

router.get('/activeTemplateTitle', template.activeTemplate);
router.post('/schedule', active.setTemplateSchedule);
router.get('/schedule/:id', active.getTemplateSchedule);
router.get('/dynamic', landingPage.dynamic);
router.get('/static', landingPage.static);
router.get('/producer', landingPage.producer);

router.use(expressJwt({
  secret: config.jwt.secret,
  requestProperty: 'token',
  credentialsRequired: false,
  getToken: userToken.get
}));
router.use(userToken.attachToRequest);
router.get('/t/templates', template.getTemplates);
router.get('/t/template/:id', template.validateStaticOAInputs, template.loadOnAirTemplate);
router.get('/t/d/:accountName', template.validateDynamicOAInputs, template.loadOnAirTemplate);
router.param('userTemplateId', settings.attachToRequestByUserTemplateId);
router.get('/t/template/:userTemplateId/settings', settings.get);
router.patch('/t/template/:userTemplateId/setting/:settingKey', settings.update);

module.exports = router;
